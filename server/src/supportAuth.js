import { createHmac, timingSafeEqual } from 'node:crypto';

const supportTokenLifetimeMs = 8 * 60 * 60 * 1000;

export function assertSupportConfiguration() {
  const password = process.env.SUPPORT_DASHBOARD_PASSWORD?.trim();
  const secret = process.env.SUPPORT_SESSION_SECRET?.trim();
  if (!password || password.length < 12) {
    throw new Error('SUPPORT_DASHBOARD_PASSWORD must be at least 12 characters long.');
  }
  if (!secret || secret.length < 32) {
    throw new Error('SUPPORT_SESSION_SECRET must be at least 32 characters long.');
  }
  if (password === secret) {
    throw new Error('SUPPORT_DASHBOARD_PASSWORD and SUPPORT_SESSION_SECRET must be different.');
  }
}

export function verifySupportPassword(candidate, configured = process.env.SUPPORT_DASHBOARD_PASSWORD) {
  if (typeof candidate !== 'string' || typeof configured !== 'string' || !configured) return false;
  const candidateBuffer = Buffer.from(candidate);
  const configuredBuffer = Buffer.from(configured);
  return candidateBuffer.length === configuredBuffer.length
    && timingSafeEqual(candidateBuffer, configuredBuffer);
}

export function createSupportToken(secret = process.env.SUPPORT_SESSION_SECRET, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ expiresAt: now + supportTokenLifetimeMs })).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySupportToken(token, secret = process.env.SUPPORT_SESSION_SECRET, now = Date.now()) {
  if (typeof token !== 'string' || typeof secret !== 'string' || !secret) return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return false;
  const expected = createHmac('sha256', secret).update(payload).digest();
  let actual;
  try {
    actual = Buffer.from(signature, 'base64url');
  } catch {
    return false;
  }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number.isSafeInteger(data.expiresAt) && data.expiresAt > now;
  } catch {
    return false;
  }
}

export function requireSupportAgent(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer ([^\s]+)$/i);
  if (!match || !verifySupportToken(match[1])) {
    return res.status(401).json({ error: 'Please sign in to the support inbox.' });
  }
  next();
}
