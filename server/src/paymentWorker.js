import { enqueueEmail, getBusinessEmail, notifyEmailWorker } from './email.js';
import { deliveryZones } from './delivery.js';
import { enqueuePaymentOutcomeEmails, formatDeliveryDetails, formatOrderSummary } from './orderEmails.js';
import {
  getMegaPayTransactionStatus, isMegaPayCancellation, normalizeKenyanPhone,
  verifyMegaPayTransactionStatus,
} from './megapay.js';

let pool;
let processing = false;
let checkingStatuses = false;

function callbackIdentityMatches(callback, payment) {
  const amount = Number(callback.TransactionAmount);
  let phone;
  try {
    phone = normalizeKenyanPhone(String(callback.Msisdn || ''));
  } catch {
    return false;
  }
  return callback.TransactionID === payment.transaction_request_id
    && callback.TransactionReference === payment.reference
    && Number.isSafeInteger(amount)
    && amount === payment.amount
    && phone === payment.phone;
}

async function finalizePayment(payment, result) {
  const client = await pool.connect();
  let transactionStarted = false;
  try {
    await client.query('BEGIN');
    transactionStarted = true;
    const { rows: [current] } = await client.query(
      `SELECT p.status, p.order_id, p.reference, p.amount, p.transaction_receipt,
              o.order_number, o.customer_name, o.customer_email, o.customer_phone,
              o.delivery_zone, o.delivery_county, o.delivery_town,
              o.delivery_area, o.delivery_landmark, o.recipient_name, o.recipient_phone,
              o.delivery_notes, o.subtotal, o.delivery_fee, o.total
       FROM payments p
       JOIN orders o ON o.id = p.order_id
       WHERE p.id = $1
       FOR UPDATE OF p, o`,
      [payment.id],
    );
    if (!current || current.status !== 'pending') {
      await client.query(
        `UPDATE payments
         SET callback_payload = NULL, callback_locked_at = NULL, status_check_locked_at = NULL
         WHERE id = $1`,
        [payment.id],
      );
      await client.query('COMMIT');
      transactionStarted = false;
      return false;
    }

    await client.query(
      `UPDATE payments
       SET status = $2, transaction_id = $3, transaction_receipt = $4,
           failure_reason = $5, callback_payload = NULL, callback_locked_at = NULL,
           status_check_locked_at = NULL,
           last_callback_error = '', completed_at = CASE WHEN $2 = 'completed' THEN NOW() ELSE NULL END
       WHERE id = $1`,
      [
        payment.id,
        result.status,
        result.transactionId || null,
        result.receipt || null,
        result.reason || '',
      ],
    );
    const orderStatus = result.status === 'completed'
      ? 'paid'
      : result.status === 'cancelled'
        ? 'payment_cancelled'
        : 'payment_failed';
    await client.query(
      'UPDATE orders SET status = $2 WHERE id = $1',
      [current.order_id, orderStatus],
    );

    const { rows: items } = await client.query(
      `SELECT product_name AS name, product_size AS size, quantity,
              unit_price AS "unitPrice", line_total AS "lineTotal"
       FROM order_items WHERE order_id = $1 ORDER BY product_size`,
      [current.order_id],
    );
    const orderDetails = {
      orderNumber: current.order_number,
      name: current.customer_name,
      customerEmail: current.customer_email,
      phone: current.customer_phone,
      deliveryZoneLabel: deliveryZones[current.delivery_zone]?.label || 'Delivery zone not recorded',
      deliveryCounty: current.delivery_county || 'Not recorded',
      deliveryTown: current.delivery_town || 'Not recorded',
      deliveryArea: current.delivery_area || 'Not recorded',
      deliveryLandmark: current.delivery_landmark || 'Not recorded',
      recipientName: current.recipient_name || current.customer_name,
      recipientPhone: current.recipient_phone || current.customer_phone,
      deliveryNotes: current.delivery_notes,
      subtotal: Number(current.subtotal),
      deliveryFee: Number(current.delivery_fee),
      total: Number(current.total),
      products: items.map((item) => ({
        ...item,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        lineTotal: Number(item.lineTotal),
      })),
    };
    const statusLabel = result.status === 'completed'
      ? 'Paid'
      : result.status === 'cancelled'
        ? 'Cancelled'
        : 'Failed';
    const summary = [
      formatOrderSummary(orderDetails),
      `Payment status: ${statusLabel}`,
      ...(result.receipt ? [`M-Pesa receipt: ${result.receipt}`] : []),
    ].join('\n');

    if (result.status === 'completed') {
      await enqueueEmail(client, {
        to: getBusinessEmail(),
        replyTo: current.customer_email,
        subject: `Order confirmed: ${current.order_number}`,
        text: [
          'MegaPay has verified the payment. The order is confirmed.',
          '',
          summary,
          '',
          `Customer: ${current.customer_name}`,
          `Email: ${current.customer_email}`,
          `Phone: ${current.customer_phone}`,
          ...formatDeliveryDetails(orderDetails).split('\n'),
        ].join('\n'),
      });
      await enqueueEmail(client, {
        to: current.customer_email,
        subject: `Order confirmed: ${current.order_number}`,
        text: [
          `Hello ${current.customer_name},`,
          '',
          'Your M-Pesa payment has been verified and your order is confirmed.',
          '',
          summary,
          '',
          ...formatDeliveryDetails(orderDetails).split('\n'),
          '',
          'Dreams Sanitary Panties',
        ].join('\n'),
      });
    } else {
      await enqueuePaymentOutcomeEmails(
        client,
        orderDetails,
        result.status,
        result.reason || 'M-Pesa payment was not completed.',
      );
    }

    await client.query('COMMIT');
    transactionStarted = false;
    notifyEmailWorker();
    return true;
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Payment rollback failed:', rollbackError.message);
      }
    }
    throw error;
  } finally {
    client.release();
  }
}

async function retryCallback(payment, error) {
  const attempts = payment.callback_attempts + 1;
  const delaySeconds = Math.min(3600, 15 * (2 ** Math.min(attempts - 1, 8)));
  const message = error instanceof Error ? error.message : 'Unknown payment verification error.';
  await pool.query(
    `UPDATE payments
     SET callback_attempts = $2, callback_retry_at = NOW() + ($3 * INTERVAL '1 second'),
         callback_locked_at = NULL, last_callback_error = $4
     WHERE id = $1 AND status = 'pending'`,
    [payment.id, attempts, delaySeconds, message.slice(0, 1000)],
  );
  console.error(`MegaPay callback verification failed for payment ${payment.id}; retrying: ${message}`);
}

async function processCallback(payment) {
  const callback = payment.callback_payload;
  if (!callbackIdentityMatches(callback, payment)) {
    await pool.query(
      `UPDATE payments SET callback_payload = NULL, callback_locked_at = NULL,
                           last_callback_error = 'Callback did not match the stored payment request.'
       WHERE id = $1 AND status = 'pending'`,
      [payment.id],
    );
    console.error(`Ignored MegaPay callback with mismatched details for payment ${payment.id}.`);
    return;
  }

  const callbackCode = Number(callback.ResponseCode);
  if (!Number.isInteger(callbackCode)) {
    await retryCallback(payment, new Error('MegaPay callback had an invalid response code.'));
    return;
  }
  if (callbackCode !== 0) {
    const responseDescription = String(callback.ResponseDescription || 'M-Pesa payment was not completed.');
    await finalizePayment(payment, {
      status: isMegaPayCancellation(callbackCode, responseDescription) ? 'cancelled' : 'failed',
      transactionId: callback.TransactionID,
      reason: responseDescription.slice(0, 500),
    });
    return;
  }

  try {
    const providerStatus = await getMegaPayTransactionStatus(payment.transaction_request_id);
    const result = verifyMegaPayTransactionStatus(providerStatus, payment);
    if (!result) {
      throw new Error('MegaPay is still processing the payment.');
    }
    await finalizePayment(payment, result);
  } catch (error) {
    await retryCallback(payment, error);
  }
}

async function processPaymentCallbacks() {
  if (processing) return;
  processing = true;
  try {
    const { rows } = await pool.query(
      `WITH queued AS (
         SELECT id
         FROM payments
         WHERE status = 'pending' AND callback_payload IS NOT NULL
           AND callback_retry_at <= NOW()
           AND (callback_locked_at IS NULL OR callback_locked_at < NOW() - INTERVAL '5 minutes')
         ORDER BY callback_retry_at, id
         FOR UPDATE SKIP LOCKED
         LIMIT 10
       )
       UPDATE payments AS payment
       SET callback_locked_at = NOW()
       FROM queued
       WHERE payment.id = queued.id
       RETURNING payment.id, payment.reference, payment.transaction_request_id,
                 payment.phone, payment.amount, payment.status, payment.callback_payload,
                 payment.callback_attempts`,
    );
    for (const payment of rows) {
      try {
        await processCallback(payment);
      } catch (error) {
        await retryCallback(payment, error);
      }
    }
  } catch (error) {
    console.error('MegaPay callback queue processing failed:', error instanceof Error ? error.message : error);
  } finally {
    processing = false;
  }
}

async function scheduleStatusCheck(payment, error = null) {
  const attempts = payment.status_check_attempts + 1;
  const delaySeconds = Math.min(300, 15 * (2 ** Math.min(attempts - 1, 4)));
  const message = error instanceof Error ? error.message : '';
  await pool.query(
    `UPDATE payments
     SET status_check_attempts = $2,
         status_check_at = NOW() + ($3 * INTERVAL '1 second'),
         status_check_locked_at = NULL,
         last_status_check_error = $4
     WHERE id = $1 AND status = 'pending'`,
    [payment.id, attempts, delaySeconds, message.slice(0, 1000)],
  );
  if (error) console.error(`MegaPay status check failed for payment ${payment.id}; retrying: ${message}`);
}

async function checkPendingPaymentStatus(payment) {
  try {
    const providerStatus = await getMegaPayTransactionStatus(payment.transaction_request_id);
    const result = verifyMegaPayTransactionStatus(providerStatus, payment);
    if (result) {
      await finalizePayment(payment, result);
      return;
    }
    await scheduleStatusCheck(payment);
  } catch (error) {
    await scheduleStatusCheck(payment, error);
  }
}

async function processPendingPaymentStatuses() {
  if (checkingStatuses) return;
  checkingStatuses = true;
  try {
    const { rows } = await pool.query(
      `WITH due AS (
         SELECT id
         FROM payments
         WHERE status = 'pending'
           AND transaction_request_id IS NOT NULL
           AND callback_payload IS NULL
           AND created_at > NOW() - INTERVAL '24 hours'
           AND status_check_at <= NOW()
           AND (status_check_locked_at IS NULL
             OR status_check_locked_at < NOW() - INTERVAL '2 minutes')
         ORDER BY status_check_at, id
         FOR UPDATE SKIP LOCKED
         LIMIT 10
       )
       UPDATE payments AS payment
       SET status_check_at = NOW() + INTERVAL '15 seconds',
           status_check_locked_at = NOW()
       FROM due
       WHERE payment.id = due.id
       RETURNING payment.id, payment.reference, payment.transaction_request_id,
                 payment.phone, payment.amount, payment.status, payment.status_check_attempts`,
    );
    for (const payment of rows) {
      await checkPendingPaymentStatus(payment);
    }
  } catch (error) {
    console.error('MegaPay pending status check failed:', error instanceof Error ? error.message : error);
  } finally {
    checkingStatuses = false;
  }
}

export function startPaymentWorker(databasePool) {
  pool = databasePool;
  setInterval(() => { void processPaymentCallbacks(); }, 5_000);
  setInterval(() => { void processPendingPaymentStatuses(); }, 15_000);
  void processPaymentCallbacks();
  void processPendingPaymentStatuses();
}

export function notifyPaymentWorker() {
  void processPaymentCallbacks();
  void processPendingPaymentStatuses();
}
