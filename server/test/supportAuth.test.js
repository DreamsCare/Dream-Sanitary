import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertSupportConfiguration, createSupportToken, verifySupportPassword, verifySupportToken,
} from '../src/supportAuth.js';

test('support passwords are compared without accepting partial matches', () => {
  assert.equal(verifySupportPassword('team-password-123', 'team-password-123'), true);
  assert.equal(verifySupportPassword('team-password-12', 'team-password-123'), false);
  assert.equal(verifySupportPassword(undefined, 'team-password-123'), false);
});

test('support dashboard tokens are signed and expire after eight hours', () => {
  const secret = 'a-test-secret-long-enough-for-support-inbox';
  const now = 1_800_000_000_000;
  const token = createSupportToken(secret, now);

  assert.equal(verifySupportToken(token, secret, now), true);
  assert.equal(verifySupportToken(token, 'a-different-secret-long-enough-for-support', now), false);
  assert.equal(verifySupportToken(token, secret, now + 8 * 60 * 60 * 1000), false);
  assert.equal(verifySupportToken(`${token}tampered`, secret, now), false);
});

test('support dashboard configuration rejects missing or weak credentials', (t) => {
  const previousPassword = process.env.SUPPORT_DASHBOARD_PASSWORD;
  const previousSecret = process.env.SUPPORT_SESSION_SECRET;
  t.after(() => {
    if (previousPassword === undefined) delete process.env.SUPPORT_DASHBOARD_PASSWORD;
    else process.env.SUPPORT_DASHBOARD_PASSWORD = previousPassword;
    if (previousSecret === undefined) delete process.env.SUPPORT_SESSION_SECRET;
    else process.env.SUPPORT_SESSION_SECRET = previousSecret;
  });

  process.env.SUPPORT_DASHBOARD_PASSWORD = 'a-long-team-password';
  process.env.SUPPORT_SESSION_SECRET = 'a-test-secret-long-enough-for-support-inbox';
  assert.doesNotThrow(assertSupportConfiguration);

  process.env.SUPPORT_DASHBOARD_PASSWORD = 'short';
  assert.throws(assertSupportConfiguration, /at least 12 characters/);

  process.env.SUPPORT_DASHBOARD_PASSWORD = 'a-test-secret-long-enough-for-support-inbox';
  assert.throws(assertSupportConfiguration, /must be different/);
});
