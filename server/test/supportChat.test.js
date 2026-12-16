import assert from 'node:assert/strict';
import test from 'node:test';
import express from 'express';
import supportChatRouter from '../src/supportChat.js';

test('support inbox routes require a valid shared-password session', async (t) => {
  const previousPassword = process.env.SUPPORT_DASHBOARD_PASSWORD;
  const previousSecret = process.env.SUPPORT_SESSION_SECRET;
  process.env.SUPPORT_DASHBOARD_PASSWORD = 'a-long-team-password';
  process.env.SUPPORT_SESSION_SECRET = 'a-test-secret-long-enough-for-support-inbox';
  t.after(() => {
    if (previousPassword === undefined) delete process.env.SUPPORT_DASHBOARD_PASSWORD;
    else process.env.SUPPORT_DASHBOARD_PASSWORD = previousPassword;
    if (previousSecret === undefined) delete process.env.SUPPORT_SESSION_SECRET;
    else process.env.SUPPORT_SESSION_SECRET = previousSecret;
  });

  const app = express();
  app.use(express.json());
  app.use('/api/support', supportChatRouter({
    query: async () => ({ rows: [] }),
  }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}/api/support`;
  const unauthorized = await fetch(`${baseUrl}/conversations`);
  assert.equal(unauthorized.status, 401);

  const rejectedLogin = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'wrong-password' }),
  });
  assert.equal(rejectedLogin.status, 401);

  const acceptedLogin = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'a-long-team-password' }),
  });
  assert.equal(acceptedLogin.status, 200);
  assert.equal(acceptedLogin.headers.get('cache-control'), 'no-store');
  const { token } = await acceptedLogin.json();

  const inbox = await fetch(`${baseUrl}/conversations`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(inbox.status, 200);
  assert.deepEqual(await inbox.json(), []);
});
