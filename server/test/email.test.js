import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertEmailConfiguration, deliverEmail, renderBrandedEmail,
} from '../src/email.js';

test('renders a branded, escaped HTML email with a website call to action', () => {
  const html = renderBrandedEmail(
    'Order confirmed: DR-ORDER-1',
    'Hello <img src=x onerror=alert(1)>\n\nDreams M/L Test Order (Not for Retail) (M/L) x 1 @ KSh 1 each: KSh 1\nTotal: KSh 1',
  );

  assert.match(html, /DREAMS/);
  assert.match(html, /background:#42152f/);
  assert.match(html, /Visit the Dreams website/);
  assert.match(html, /Dreams M\/L Test Order \(Not for Retail\)/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(html, /<img src=x onerror=/i);
  assert.match(html, /href="https:\/\/dreamsanitary\.com\/shop"/);
});

test('Gmail port 587 uses STARTTLS rather than implicit TLS', () => {
  const keys = [
    'EMAIL_PROVIDER', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_REQUIRE_TLS',
    'SMTP_USER', 'SMTP_PASS', 'RESEND_API_KEY', 'EMAIL_TO', 'EMAIL_FROM',
  ];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, {
    EMAIL_PROVIDER: 'smtp',
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: '587',
    SMTP_SECURE: 'false',
    SMTP_REQUIRE_TLS: 'true',
    SMTP_USER: 'care@example.test',
    SMTP_PASS: 'test-app-password',
    EMAIL_TO: 'orders@example.test',
    EMAIL_FROM: 'care@example.test',
  });
  try {
    assert.doesNotThrow(assertEmailConfiguration);
    process.env.SMTP_SECURE = 'true';
    assert.throws(assertEmailConfiguration, /SMTP_SECURE must be false on port 587/);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test('Resend provider sends queued mail over HTTPS with the configured sender', async () => {
  const keys = ['EMAIL_PROVIDER', 'RESEND_API_KEY', 'EMAIL_FROM_NAME', 'EMAIL_FROM', 'EMAIL_TO'];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  const previousFetch = globalThis.fetch;
  let request;
  Object.assign(process.env, {
    EMAIL_PROVIDER: 'resend',
    RESEND_API_KEY: 'test-resend-key',
    EMAIL_FROM_NAME: 'Dreams Period Panties',
    EMAIL_FROM: 'care@example.test',
    EMAIL_TO: 'orders@example.test',
  });
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return new Response('{}', { status: 200 });
  };
  try {
    assert.doesNotThrow(assertEmailConfiguration);
    await deliverEmail({
      recipient: 'customer@example.test',
      reply_to: 'customer@example.test',
      subject: 'Order update',
      body: 'Your order has been updated.',
    });
    assert.equal(request.url, 'https://api.resend.com/emails');
    assert.equal(request.options.headers.Authorization, 'Bearer test-resend-key');
    assert.deepEqual(JSON.parse(request.options.body), {
      from: 'Dreams Period Panties <care@example.test>',
      to: ['customer@example.test'],
      reply_to: 'customer@example.test',
      subject: 'Order update',
      text: 'Your order has been updated.',
      html: renderBrandedEmail('Order update', 'Your order has been updated.'),
    });
  } finally {
    globalThis.fetch = previousFetch;
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test('Resend configuration requires an API key', () => {
  const keys = ['EMAIL_PROVIDER', 'RESEND_API_KEY', 'EMAIL_FROM', 'EMAIL_TO'];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, {
    EMAIL_PROVIDER: 'resend',
    RESEND_API_KEY: '',
    EMAIL_FROM: 'care@example.test',
    EMAIL_TO: 'orders@example.test',
  });
  try {
    assert.throws(assertEmailConfiguration, /Set: RESEND_API_KEY/);
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});
