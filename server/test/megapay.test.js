import assert from 'node:assert/strict';
import test from 'node:test';
import {
  initiateMegaPayStk, isMegaPayCancellation, MegaPayRequestError, normalizeKenyanPhone,
  verifyMegaPayTransactionStatus,
} from '../src/megapay.js';

test('normalizes common Kenyan mobile number formats', () => {
  assert.equal(normalizeKenyanPhone('0712 345 678'), '254712345678');
  assert.equal(normalizeKenyanPhone('+254 112 345 678'), '254112345678');
  assert.equal(normalizeKenyanPhone('712345678'), '254712345678');
  assert.throws(() => normalizeKenyanPhone('+14155550123'), /Kenyan mobile number/);
});

test('recognizes M-Pesa cancellation codes and descriptions', () => {
  assert.equal(isMegaPayCancellation('1032'), true);
  assert.equal(isMegaPayCancellation(1, 'Request cancelled by user'), true);
  assert.equal(isMegaPayCancellation(1, 'Insufficient funds'), false);
});

test('only accepts a completed payment whose provider details match the order', () => {
  const payment = {
    transaction_request_id: 'SOFTPID123',
    reference: 'DR-ORDER-1',
    amount: 750,
    phone: '254712345678',
  };
  const status = {
    ResultCode: '200',
    TransactionStatus: 'Completed',
    TransactionCode: '0',
    TransactionID: 'MPESA-TRANSACTION-456',
    TransactionReference: 'DR-ORDER-1',
    TransactionAmount: '750',
    TransactionReceipt: 'QWE123ASD',
    Msisdn: '254712345678',
  };

  assert.deepEqual(verifyMegaPayTransactionStatus(status, payment), {
    status: 'completed',
    transactionId: 'MPESA-TRANSACTION-456',
    receipt: 'QWE123ASD',
  });
  const statusWithoutTransactionId = { ...status };
  delete statusWithoutTransactionId.TransactionID;
  assert.deepEqual(verifyMegaPayTransactionStatus(statusWithoutTransactionId, payment), {
    status: 'completed',
    transactionId: 'QWE123ASD',
    receipt: 'QWE123ASD',
  });
  assert.throws(
    () => verifyMegaPayTransactionStatus({ ...status, TransactionAmount: '1' }, payment),
    /could not be verified/,
  );
  assert.throws(
    () => verifyMegaPayTransactionStatus({ ...status, Msisdn: '254112345678' }, payment),
    /could not be verified/,
  );
  assert.equal(
    verifyMegaPayTransactionStatus({ ...status, TransactionStatus: 'Pending' }, payment),
    null,
  );
  assert.deepEqual(
    verifyMegaPayTransactionStatus({
      ...status,
      TransactionStatus: 'Cancelled by user',
      ResultDesc: 'Cancelled by user',
    }, payment),
    { status: 'cancelled', reason: 'Cancelled by user' },
  );
  assert.deepEqual(
    verifyMegaPayTransactionStatus({
      ...status,
      TransactionStatus: 'Failed',
      TransactionCode: '2001',
      ResultDesc: 'Success. Request accepted for processing',
    }, payment),
    { status: 'failed', reason: 'Failed (code 2001)' },
  );
  assert.deepEqual(
    verifyMegaPayTransactionStatus({
      ...status,
      TransactionStatus: 'Failed',
      TransactionCode: '1032',
      ResultDesc: 'Success. Request accepted for processing',
    }, payment),
    { status: 'cancelled', reason: 'M-Pesa payment was cancelled.' },
  );
});

test('sends STK requests to MegaPay from the server with the required fields', async () => {
  const previous = {
    key: process.env.MEGAPAY_API_KEY,
    email: process.env.MEGAPAY_EMAIL,
    fetch: globalThis.fetch,
  };
  process.env.MEGAPAY_API_KEY = 'test-key-not-a-real-credential';
  process.env.MEGAPAY_EMAIL = 'merchant@example.test';
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://megapay.co.ke/backend/v1/initiatestk');
    assert.equal(options.method, 'POST');
    assert.deepEqual(JSON.parse(options.body), {
      api_key: 'test-key-not-a-real-credential',
      email: 'merchant@example.test',
      amount: '750',
      msisdn: '254712345678',
      reference: 'DR-ORDER-1',
    });
    return { ok: true, json: async () => ({ success: '200', transaction_request_id: 'SOFTPID123' }) };
  };
  try {
    assert.equal(await initiateMegaPayStk({
      amount: 750,
      phone: '254712345678',
      reference: 'DR-ORDER-1',
    }), 'SOFTPID123');
  } finally {
    if (previous.key === undefined) delete process.env.MEGAPAY_API_KEY;
    else process.env.MEGAPAY_API_KEY = previous.key;
    if (previous.email === undefined) delete process.env.MEGAPAY_EMAIL;
    else process.env.MEGAPAY_EMAIL = previous.email;
    globalThis.fetch = previous.fetch;
  }
});

test('treats ambiguous STK responses as pending instead of a definite payment failure', async () => {
  const previous = {
    key: process.env.MEGAPAY_API_KEY,
    email: process.env.MEGAPAY_EMAIL,
    fetch: globalThis.fetch,
  };
  process.env.MEGAPAY_API_KEY = 'test-key-not-a-real-credential';
  process.env.MEGAPAY_EMAIL = 'merchant@example.test';
  try {
    for (const response of [
      { ok: true, json: async () => ({ success: '202', transaction_request_id: 'SOFTPID123' }) },
      { ok: false, status: 400, json: async () => ({ transaction_request_id: 'SOFTPID123' }) },
    ]) {
      globalThis.fetch = async () => response;
      await assert.rejects(
        initiateMegaPayStk({ amount: 750, phone: '254712345678', reference: 'DR-ORDER-1' }),
        (error) => {
          assert.ok(error instanceof MegaPayRequestError);
          assert.equal(error.uncertain, true);
          assert.equal(error.transactionRequestId, 'SOFTPID123');
          return true;
        },
      );
    }
  } finally {
    if (previous.key === undefined) delete process.env.MEGAPAY_API_KEY;
    else process.env.MEGAPAY_API_KEY = previous.key;
    if (previous.email === undefined) delete process.env.MEGAPAY_EMAIL;
    else process.env.MEGAPAY_EMAIL = previous.email;
    globalThis.fetch = previous.fetch;
  }
});
