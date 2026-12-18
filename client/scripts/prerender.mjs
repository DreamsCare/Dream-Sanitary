import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const clientDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = path.join(clientDirectory, 'dist');
const siteOrigin = 'https://dreamsanitary.com';
const reactRouterDirectory = path.dirname(fileURLToPath(import.meta.resolve('react-router/package.json')));
const routerEsmAliases = [
  ['react-router-dom', path.join(path.dirname(fileURLToPath(import.meta.resolve('react-router-dom/package.json'))), 'dist', 'index.mjs')],
  ['react-router', path.join(reactRouterDirectory, 'dist', 'development', 'index.mjs')],
  ['react-router/dom', path.join(reactRouterDirectory, 'dist', 'development', 'dom-export.mjs')],
].map(([name, location]) => ({
  find: new RegExp(`^${name.replaceAll('/', '\\/')}$`),
  replacement: location,
}));
const sitemap = await readFile(path.join(clientDirectory, 'public', 'sitemap.xml'), 'utf8');
const sitemapRoutes = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(([, location]) => {
  const url = new URL(location);
  if (url.origin !== siteOrigin || url.search || url.hash) {
    throw new Error(`Unsupported sitemap URL: ${location}`);
  }
  return url.pathname;
});
const notFoundRoute = '/__static_not_found__';
const routes = [...sitemapRoutes, '/cart', '/support/inbox', notFoundRoute];

if (!sitemapRoutes.length) throw new Error('The sitemap contains no URLs to prerender.');

const vite = await createServer({
  configFile: path.join(clientDirectory, 'vite.config.js'),
  root: clientDirectory,
  server: { middlewareMode: true },
  resolve: { alias: routerEsmAliases },
  appType: 'custom',
  logLevel: 'error',
});

const escapeAttribute = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');
const escapeJsonForHtml = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');

function replaceMeta(html, key, keyValue, contentValue) {
  const content = escapeAttribute(contentValue);
  const expression = new RegExp(`<meta\\s+${key}="${keyValue}"[^>]*\\/?>`);
  if (!expression.test(html)) throw new Error(`Missing metadata element: ${key}="${keyValue}"`);
  return html.replace(expression, `<meta ${key}="${keyValue}" content="${content}" />`);
}

try {
  const { default: App, SeoMetadataContext } = await vite.ssrLoadModule('/src/App.jsx');
  const { StaticRouter } = await vite.ssrLoadModule('react-router-dom');
  const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');

  for (const route of routes) {
    const isNotFound = route === notFoundRoute;
    const isSitemapRoute = sitemapRoutes.includes(route);
    const metadata = {};
    globalThis.window = {
      matchMedia: () => ({ matches: false }),
      crypto: { randomUUID: () => '00000000-0000-4000-8000-000000000000' },
    };
    const page = renderToString(
      React.createElement(
        SeoMetadataContext.Provider,
        { value: metadata },
        React.createElement(
          StaticRouter,
          { location: route },
          React.createElement(App),
        ),
      ),
    );

    if (!metadata.title || !metadata.description || !metadata.canonicalUrl) {
      throw new Error(`Route metadata was not rendered for ${route}`);
    }
    if (metadata.noindex === isSitemapRoute) {
      throw new Error(`Route indexability does not match the sitemap: ${route}`);
    }

    let html = template.replace('<div id="root"></div>', `<div id="root">${page}</div>`);
    if (html === template) throw new Error('Could not find the app root in the build template.');
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttribute(metadata.title)}</title>`);
    html = replaceMeta(html, 'name', 'description', metadata.description);
    html = replaceMeta(html, 'name', 'robots', metadata.noindex ? 'noindex, follow' : 'index, follow');
    html = replaceMeta(html, 'property', 'og:title', metadata.title);
    html = replaceMeta(html, 'property', 'og:description', metadata.description);
    html = replaceMeta(html, 'property', 'og:url', metadata.canonicalUrl);
    html = replaceMeta(html, 'name', 'twitter:title', metadata.title);
    html = replaceMeta(html, 'name', 'twitter:description', metadata.description);
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${escapeAttribute(metadata.canonicalUrl)}" />`,
    );

    if (metadata.structuredData) {
      html = html.replace(
        '</head>',
        `<script id="route-structured-data" type="application/ld+json">${escapeJsonForHtml(metadata.structuredData)}</script>\n  </head>`,
      );
    }
    if (isNotFound) {
      html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, '');
      html = html.replace(/<meta\s+property="og:url"[^>]*\/?>/, '');
    }
    if (route !== '/') {
      html = html.replace(
        /<link\s+rel="preload"\s+as="image"\s+href="\/images\/Pink Satin Period Care Portrait\.png"\s+fetchpriority="high"\s*\/?>/,
        '',
      );
    }

    const outputPath = isNotFound
      ? path.join(outputDirectory, '404.html')
      : route === '/'
        ? path.join(outputDirectory, 'index.html')
        : path.join(outputDirectory, route.slice(1), 'index.html');
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html);
    console.log(`Prerendered ${route}`);
  }

  const redirectsPath = path.join(outputDirectory, '_redirects');
  const redirects = await readFile(redirectsPath, 'utf8');
  const fallbackRule = /^\/\*\s+\/index\.html\s+200\s*$/m;
  if (!fallbackRule.test(redirects)) throw new Error('Could not find the SPA fallback in _redirects.');
  const routeRules = routes
    .filter((route) => route !== '/' && route !== notFoundRoute)
    .flatMap((route) => [`${route} ${route}/index.html 200`, `${route}/ ${route}/index.html 200`])
    .join('\n');
  await writeFile(redirectsPath, redirects.replace(fallbackRule, `${routeRules}\n/* /404.html 404`));
} finally {
  delete globalThis.window;
  await vite.close();
}
