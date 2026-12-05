import assert from 'node:assert/strict';
import test from 'node:test';
import { assertEmailConfiguration, renderBrandedEmail } from '../src/email.js';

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
    'SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_REQUIRE_TLS',
    'SMTP_USER', 'SMTP_PASS', 'EMAIL_TO', 'EMAIL_FROM',
  ];
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  Object.assign(process.env, {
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
