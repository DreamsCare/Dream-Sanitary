const apiBaseUrl = 'https://megapay.co.ke/backend/v1';

export class MegaPayRequestError extends Error {
  constructor(message, { uncertain = false, transactionRequestId = null } = {}) {
    super(message);
    this.uncertain = uncertain;
    this.transactionRequestId = transactionRequestId;
  }
}

export function assertMegaPayConfiguration() {
  const missing = ['MEGAPAY_API_KEY', 'MEGAPAY_EMAIL']
    .filter((name) => !process.env[name]?.trim());
  if (missing.length) {
    throw new Error(`MegaPay is not configured. Set: ${missing.join(', ')}.`);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.MEGAPAY_EMAIL.trim())) {
    throw new Error('MEGAPAY_EMAIL must be a valid email address.');
  }
}

export function normalizeKenyanPhone(value) {
  if (typeof value !== 'string') throw new Error('Enter a valid Kenyan mobile number.');
  const raw = value.trim().replace(/[\s()-]/g, '').replace(/^\+/, '');
  if (/^0[17]\d{8}$/.test(raw)) return `254${raw.slice(1)}`;
  if (/^254[17]\d{8}$/.test(raw)) return raw;
  if (/^[17]\d{8}$/.test(raw)) return `254${raw}`;
  throw new Error('Enter a valid Kenyan mobile number, such as 0712345678.');
}

async function postMegaPay(path, payload) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}/${path}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.MEGAPAY_API_KEY.trim(),
        email: process.env.MEGAPAY_EMAIL.trim(),
        ...payload,
      }),
      signal: AbortSignal.timeout(path === 'initiatestk' ? 20_000 : 7_000),
    });
  } catch (error) {
    throw new MegaPayRequestError(
      `Could not connect to MegaPay: ${error instanceof Error ? error.message : 'network error'}`,
      { uncertain: true },
    );
  }
  let result;
  try {
    result = await response.json();
  } catch {
    throw new MegaPayRequestError(
      response.ok
        ? 'MegaPay returned an invalid response.'
        : `MegaPay returned HTTP ${response.status} with an invalid response.`,
      { uncertain: true },
    );
  }
  const transactionRequestId = typeof result?.transaction_request_id === 'string'
    ? result.transaction_request_id.trim() || null
    : null;
  if (!response.ok) {
    throw new MegaPayRequestError(`MegaPay returned HTTP ${response.status}.`, {
      uncertain: true,
      transactionRequestId,
    });
  }
  return result;
}

export async function initiateMegaPayStk({ amount, phone, reference }) {
  const result = await postMegaPay('initiatestk', {
    amount: String(amount),
    msisdn: phone,
    reference,
  });
  const requestId = typeof result?.transaction_request_id === 'string'
    ? result.transaction_request_id.trim() || null
    : null;
  if (String(result?.success) !== '200') {
    throw new MegaPayRequestError('MegaPay did not confirm whether it accepted the M-Pesa payment request.', {
      uncertain: true,
      transactionRequestId: requestId,
    });
  }
  if (!requestId) {
    throw new MegaPayRequestError('MegaPay did not return a transaction reference.', { uncertain: true });
  }
  return requestId;
}

export function getMegaPayTransactionStatus(transactionRequestId) {
  return postMegaPay('transactionstatus', { transaction_request_id: transactionRequestId });
}

export function isMegaPayCancellation(responseCode, description = '') {
  return Number(responseCode) === 1032 || /cancel/i.test(String(description));
}

export function verifyMegaPayTransactionStatus(status, payment) {
  const amount = Number(status?.TransactionAmount);
  const transactionStatus = String(status?.TransactionStatus || '').toLowerCase();
  const transactionCode = String(status?.TransactionCode ?? '');
  const resultDescription = String(status?.ResultDesc || '');
  let phone;
  try {
    phone = normalizeKenyanPhone(String(status?.Msisdn || ''));
  } catch {
    throw new Error('MegaPay transaction phone number did not match the order.');
  }
  if (String(status?.ResultCode) !== '200'
    || status?.TransactionReference !== payment.reference
    || !Number.isSafeInteger(amount)
    || amount !== payment.amount
    || phone !== payment.phone) {
    throw new Error('MegaPay transaction details could not be verified.');
  }

  const transactionDescription = `${transactionStatus} ${transactionCode} ${resultDescription}`;
  if (isMegaPayCancellation(transactionCode, transactionDescription)) {
    const reason = /cancel/i.test(transactionDescription)
      ? String(status.TransactionStatus || status.ResultDesc)
      : 'M-Pesa payment was cancelled.';
    return { status: 'cancelled', reason: reason.slice(0, 500) };
  }
  if (transactionStatus === 'completed' && String(status.TransactionCode) === '0') {
    const receipt = typeof status.TransactionReceipt === 'string'
      ? status.TransactionReceipt.trim()
      : '';
    if (!receipt) {
      throw new Error('MegaPay has not returned a payment receipt yet.');
    }
    const transactionId = typeof status.TransactionID === 'string' && status.TransactionID.trim()
      ? status.TransactionID.trim()
      : receipt;
    return {
      status: 'completed',
      transactionId,
      receipt,
    };
  }
  if (/pending|processing|initiated|queued|accepted|in progress/.test(transactionStatus)) return null;
  if (/failed|expired|declined|rejected|wrong pin|incorrect pin|invalid pin|insufficient|timeout|error/.test(transactionDescription)
    || (transactionCode && transactionCode !== '0')) {
    return {
      status: 'failed',
      reason: `${status.TransactionStatus || 'M-Pesa payment failed'}${transactionCode && transactionCode !== '0' ? ` (code ${transactionCode})` : ''}`.slice(0, 500),
    };
  }
  return null;
}
