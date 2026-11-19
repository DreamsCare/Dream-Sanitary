import assert from 'node:assert/strict';
import test from 'node:test';
import { consent, email, text } from '../src/validation.js';

test('text trims surrounding whitespace', () => {
  assert.equal(text('  Dreams  ', 'Name', { required: true }), 'Dreams');
});

test('text rejects missing, short and overlong required values', () => {
  assert.throws(() => text(' ', 'Name', { required: true }), /Name is required/);
  assert.throws(() => text('tiny', 'Message', { min: 5 }), /at least 5/);
  assert.throws(() => text('too long', 'Name', { max: 3 }), /3 characters or fewer/);
});

test('optional absent text becomes an empty string', () => {
  assert.equal(text(undefined, 'Phone'), '');
});

test('email addresses are validated and normalized', () => {
  assert.equal(email(' Customer@Example.COM '), 'customer@example.com');
  assert.throws(() => email('not-an-email'), /valid email address/);
});

test('privacy consent must be explicitly true', () => {
  assert.equal(consent(true), true);
  assert.throws(() => consent(false), /accept the privacy notice/);
});
