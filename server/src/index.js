import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { initializeDatabase, pool } from './db.js';
import {
  assertEmailConfiguration, enqueueEmail, getBusinessEmail, notifyEmailWorker, startEmailWorker,
} from './email.js';
import { notifyPaymentWorker, startPaymentWorker } from './paymentWorker.js';
import {
  assertMegaPayConfiguration, initiateMegaPayStk, normalizeKenyanPhone,
} from './megapay.js';
import { consent, email, text } from './validation.js';

const app = express();
const port = Number(process.env.PORT || 5000);
const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: allowedOrigin, methods: ['GET', 'POST'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '20kb', strict: true }));

app.get('/api/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.get('/api/products', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, size, name, short_name AS "shortName", price, image, alt,
              pack, description, badge, details
       FROM products
       WHERE active = TRUE
       ORDER BY price ASC,
         CASE size WHEN 'S/M' THEN 1 WHEN 'M/L' THEN 2 WHEN 'L/XL' THEN 3 ELSE 4 END`,
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post('/api/inquiries', async (req, res, next) => {
  let client;
  let transactionStarted = false;
  try {
    const body = req.body || {};
    const type = text(body.type, 'Enquiry type', { required: true, max: 20 });
    const validTypes = ['product', 'sizing', 'order', 'delivery', 'returns', 'other', 'wholesale'];
    if (!validTypes.includes(type)) return res.status(400).json({ error: 'Choose a valid enquiry type.' });
    const privacyConsent = consent(body.consent);
    const name = text(body.name, 'Name', { required: true, max: 120 });
    const contactEmail = email(body.email);
    const phone = text(body.phone, 'Phone number', {
      required: type === 'wholesale',
      max: 40,
      min: type === 'wholesale' ? 7 : 0,
    });
    const details = type === 'wholesale'
      ? {
          businessName: text(body.businessName, 'Business name', { required: true, max: 160 }),
          location: text(body.location, 'Business location', { required: true, max: 200 }),
          businessType: text(body.businessType, 'Business type', { required: true, max: 80 }),
          estimatedQuantity: text(body.estimatedQuantity, 'Estimated order quantity', { required: true, max: 80 }),
          preferredProducts: text(body.preferredProducts, 'Preferred products', { max: 200 }),
          message: text(body.message, 'Message', { max: 2000 }),
        }
      : {
          enquiryType: type,
          orderNumber: text(body.orderNumber, 'Order number', { max: 80 }),
          message: text(body.message, 'Message', { required: true, max: 3000, min: 10 }),
        };
    client = await pool.connect();
    await client.query('BEGIN');
    transactionStarted = true;
    await client.query(
      `INSERT INTO inquiries (type, name, email, phone, details, privacy_consent)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
      [type, name, contactEmail, phone, JSON.stringify(details), privacyConsent],
    );
    const detailLines = Object.entries(details)
      .filter(([, value]) => value)
      .map(([key, value]) => `${key}: ${value}`);
    await enqueueEmail(client, {
      to: getBusinessEmail(),
      replyTo: contactEmail,
      subject: `New ${type} enquiry from ${name}`,
      text: [
        `A new ${type} enquiry was submitted on the Dreams website.`,
        '',
        `Name: ${name}`,
        `Email: ${contactEmail}`,
        `Phone: ${phone || 'Not provided'}`,
        ...detailLines,
      ].join('\n'),
    });
    await client.query('COMMIT');
    transactionStarted = false;
    notifyEmailWorker();
    res.status(201).json({ message: 'Enquiry received.' });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Enquiry rollback failed:', rollbackError.message);
      }
    }
    if (error instanceof Error && !('code' in error)) return res.status(400).json({ error: error.message });
    next(error);
  } finally {
    client?.release();
  }
});

app.post('/api/newsletter', async (req, res, next) => {
  let client;
  let transactionStarted = false;
  try {
    const body = req.body || {};
    const subscriberEmail = email(body.email);
    consent(body.consent);
    client = await pool.connect();
    await client.query('BEGIN');
    transactionStarted = true;
    const { rows } = await client.query(
      `INSERT INTO newsletter_subscriptions (email, privacy_consent)
       VALUES ($1, TRUE)
       ON CONFLICT (email) DO NOTHING
       RETURNING email`,
      [subscriberEmail],
    );
    if (!rows.length) {
      await client.query('COMMIT');
      transactionStarted = false;
      return res.status(200).json({ message: 'You are already subscribed.' });
    }
    await enqueueEmail(client, {
      to: getBusinessEmail(),
      replyTo: subscriberEmail,
      subject: 'New Dreams newsletter subscriber',
      text: `A new subscriber joined the Dreams newsletter.\n\nEmail: ${subscriberEmail}`,
    });
    await client.query('COMMIT');
    transactionStarted = false;
    notifyEmailWorker();
    res.status(201).json({ message: 'You are subscribed.' });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Newsletter rollback failed:', rollbackError.message);
      }
    }
    if (error instanceof Error && !('code' in error)) return res.status(400).json({ error: error.message });
    next(error);
  } finally {
    client?.release();
  }
});

function orderPaymentSummary(orderDetails) {
  return [
    `Order request: ${orderDetails.orderNumber}`,
    ...orderDetails.products.map((product) =>
      `${product.name} (${product.size}) x ${product.quantity}: KSh ${product.lineTotal.toLocaleString('en-KE')}`),
    `Subtotal requested by M-Pesa: KSh ${orderDetails.subtotal.toLocaleString('en-KE')}`,
  ].join('\n');
}

async function enqueuePendingPaymentEmails(queryable, orderDetails, { requestUncertain = false } = {}) {
  const summary = orderPaymentSummary(orderDetails);
  await enqueueEmail(queryable, {
    to: getBusinessEmail(),
    replyTo: orderDetails.customerEmail,
    subject: `Order ${orderDetails.orderNumber} awaiting M-Pesa payment`,
    text: [
      requestUncertain
        ? 'A new order request has been created, but the MegaPay STK initiation response was not received.'
        : 'A new order request has been created. M-Pesa payment is pending.',
      '',
      summary,
      '',
      `Customer: ${orderDetails.name}`,
      `Email: ${orderDetails.customerEmail}`,
      `Phone: ${orderDetails.phone}`,
      `Delivery address: ${orderDetails.deliveryAddress}`,
      `Delivery notes: ${orderDetails.deliveryNotes || 'None'}`,
    ].join('\n'),
  });
  await enqueueEmail(queryable, {
    to: orderDetails.customerEmail,
    subject: `M-Pesa payment requested for order ${orderDetails.orderNumber}`,
    text: [
      `Hello ${orderDetails.name},`,
      '',
      requestUncertain
        ? `We could not confirm whether an M-Pesa STK prompt was sent to ${orderDetails.phone}. Check your phone and do not submit the order again while we wait for MegaPay's result.`
        : `We sent an M-Pesa STK prompt to ${orderDetails.phone}. Enter your M-Pesa PIN on your phone to pay for your order.`,
      '',
      summary,
      '',
      'Your order will be marked as paid only after MegaPay confirms the transaction. Delivery charges, if any, will be confirmed separately.',
      '',
      'Dreams Sanitary Panties',
    ].join('\n'),
  });
}

app.post('/api/orders', async (req, res, next) => {
  let client;
  let transactionStarted = false;
  let orderDetails;
  try {
    const body = req.body || {};
    consent(body.consent);
    const checkoutKey = text(body.checkoutKey, 'Checkout request key', { required: true, max: 36 });
    if (!/^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(checkoutKey)) {
      return res.status(400).json({ error: 'Refresh checkout and try again.' });
    }
    const customer = body.customer || {};
    const name = text(customer.name, 'Name', { required: true, max: 120 });
    const customerEmail = email(customer.email);
    const phone = normalizeKenyanPhone(text(customer.phone, 'Phone number', {
      required: true,
      max: 40,
      min: 7,
    }));
    const deliveryAddress = text(body.deliveryAddress, 'Delivery address', { required: true, max: 500, min: 5 });
    const deliveryNotes = text(body.deliveryNotes, 'Delivery notes', { max: 500 });
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 10) {
      return res.status(400).json({ error: 'Your bag must contain between 1 and 10 product types.' });
    }

    const quantities = new Map();
    for (const item of body.items) {
      const productId = text(item?.productId, 'Product', { required: true, max: 80 });
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 25) {
        return res.status(400).json({ error: 'Each product quantity must be between 1 and 25 packs.' });
      }
      quantities.set(productId, (quantities.get(productId) || 0) + item.quantity);
    }
    if ([...quantities.values()].some((quantity) => quantity > 25)) {
      return res.status(400).json({ error: 'A maximum of 25 packs per product can be requested.' });
    }

    client = await pool.connect();
    await client.query('BEGIN');
    transactionStarted = true;
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
      [checkoutKey],
    );
    const { rows: [existing] } = await client.query(
      `SELECT o.order_number AS "orderNumber", o.subtotal, o.customer_phone AS phone,
              p.status AS "paymentStatus", p.transaction_request_id AS "transactionRequestId",
              p.transaction_receipt AS "transactionReceipt"
       FROM orders o
       JOIN payments p ON p.order_id = o.id
       WHERE o.checkout_key = $1
       FOR UPDATE OF o, p`,
      [checkoutKey],
    );
    if (existing) {
      await client.query('COMMIT');
      transactionStarted = false;
      if (existing.paymentStatus === 'failed') {
        return res.status(409).json({
          error: 'That payment attempt did not complete. Start checkout again to create a new order.',
          orderNumber: existing.orderNumber,
          retryWithNewKey: true,
        });
      }
      const { transactionRequestId, ...existingPayment } = existing;
      return res.status(200).json({
        ...existingPayment,
        message: existingPayment.paymentStatus === 'pending'
          ? transactionRequestId
            ? 'An M-Pesa request is already in progress for this order. Check your phone; do not submit again.'
            : 'We could not confirm whether the M-Pesa prompt was sent. Check your phone and do not submit again.'
          : undefined,
      });
    }
    const productIds = [...quantities.keys()];
    const { rows: products } = await client.query(
      `SELECT id, size, name, price FROM products
       WHERE active = TRUE AND id = ANY($1::text[]) FOR SHARE`,
      [productIds],
    );
    if (products.length !== productIds.length) {
      await client.query('ROLLBACK');
      transactionStarted = false;
      return res.status(400).json({ error: 'One or more products are no longer available. Please refresh your bag.' });
    }
    const subtotal = products.reduce((sum, product) => sum + product.price * quantities.get(product.id), 0);
    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
      await client.query('ROLLBACK');
      transactionStarted = false;
      return res.status(400).json({ error: 'The order total is invalid. Please review your bag.' });
    }

    const orderNumber = `DR-${crypto.randomUUID().replaceAll('-', '').toUpperCase()}`;
    const paymentReference = `${orderNumber}-1`;
    const { rows: [order] } = await client.query(
      `INSERT INTO orders
        (order_number, checkout_key, customer_name, customer_email, customer_phone, delivery_address, delivery_notes, subtotal, status, privacy_consent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'awaiting_payment', TRUE)
       RETURNING id`,
      [orderNumber, checkoutKey, name, customerEmail, phone, deliveryAddress, deliveryNotes, subtotal],
    );
    for (const product of products) {
      const quantity = quantities.get(product.id);
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, product_size, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [order.id, product.id, product.name, product.size, quantity, product.price, product.price * quantity],
      );
    }
    const { rows: [payment] } = await client.query(
      `INSERT INTO payments (order_id, reference, phone, amount)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [order.id, paymentReference, phone, subtotal],
    );
    await client.query('COMMIT');
    transactionStarted = false;
    orderDetails = {
      orderNumber,
      orderId: order.id,
      paymentId: payment.id,
      paymentReference,
      name,
      customerEmail,
      phone,
      deliveryAddress,
      deliveryNotes,
      subtotal,
      products: products.map((product) => ({
        name: product.name,
        size: product.size,
        quantity: quantities.get(product.id),
        lineTotal: product.price * quantities.get(product.id),
      })),
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Order rollback failed:', rollbackError.message);
      }
    }
    if (error instanceof Error && !('code' in error)) return res.status(400).json({ error: error.message });
    next(error);
    return;
  } finally {
    client?.release();
  }

  let transactionRequestId;
  try {
    transactionRequestId = await initiateMegaPayStk({
      amount: orderDetails.subtotal,
      phone: orderDetails.phone,
      reference: orderDetails.paymentReference,
    });
  } catch (error) {
    console.error('MegaPay STK initiation failed:', error instanceof Error ? error.message : error);
    if (error?.uncertain) {
      client = await pool.connect().catch(next);
      if (!client) return;
      try {
        await client.query('BEGIN');
        const { rows: [payment] } = await client.query(
          'SELECT status FROM payments WHERE id = $1 FOR UPDATE',
          [orderDetails.paymentId],
        );
        if (payment?.status === 'pending') {
          await client.query(
            `UPDATE payments SET failure_reason = 'STK initiation response was not received.'
             WHERE id = $1`,
            [orderDetails.paymentId],
          );
          await enqueuePendingPaymentEmails(client, orderDetails, { requestUncertain: true });
        }
        await client.query('COMMIT');
        notifyEmailWorker();
        return res.status(202).json({
          orderNumber: orderDetails.orderNumber,
          subtotal: orderDetails.subtotal,
          paymentStatus: payment?.status || 'pending',
          phone: orderDetails.phone,
          message: 'We could not confirm whether the M-Pesa prompt was sent. Check your phone and do not submit the order again; this page will update when MegaPay reports the result.',
        });
      } catch (updateError) {
        try {
          await client.query('ROLLBACK');
        } catch (rollbackError) {
          console.error('Uncertain payment rollback failed:', rollbackError.message);
        }
        console.error('Could not record the uncertain MegaPay request:', updateError.message);
        return res.status(500).json({
          error: 'We could not confirm whether the M-Pesa prompt was sent. Please do not submit again; contact Dreams with your order reference.',
          orderNumber: orderDetails.orderNumber,
        });
      } finally {
        client.release();
      }
    }
    const failureClient = await pool.connect().catch(next);
    if (!failureClient) return;
    try {
      await failureClient.query('BEGIN');
      await failureClient.query(
        `UPDATE payments SET status = 'failed', failure_reason = $2
         WHERE id = $1 AND status = 'pending'`,
        [orderDetails.paymentId, 'MegaPay did not accept the payment request.'],
      );
      await failureClient.query(
        `UPDATE orders SET status = 'payment_failed'
         WHERE id = $1 AND status = 'awaiting_payment'`,
        [orderDetails.orderId],
      );
      await failureClient.query('COMMIT');
    } catch (updateError) {
      try {
        await failureClient.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Payment failure rollback failed:', rollbackError.message);
      }
      console.error('Could not record MegaPay initiation failure:', updateError.message);
      return next(updateError);
    } finally {
      failureClient.release();
    }
    return res.status(502).json({
      error: 'We could not start the M-Pesa payment. Check the phone number and try again.',
      retryWithNewKey: true,
    });
  }

  client = await pool.connect().catch(next);
  if (!client) return;
  transactionStarted = false;
  try {
    await client.query('BEGIN');
    transactionStarted = true;
    const { rows } = await client.query(
      `UPDATE payments
       SET transaction_request_id = $2
       WHERE id = $1 AND (transaction_request_id IS NULL OR transaction_request_id = $2)
       RETURNING status, transaction_receipt AS "transactionReceipt"`,
      [orderDetails.paymentId, transactionRequestId],
    );
    if (!rows.length) throw new Error('The MegaPay request could not be linked to the order.');
    if (rows[0].status === 'pending') {
      await enqueuePendingPaymentEmails(client, orderDetails);
    }
    await client.query('COMMIT');
    transactionStarted = false;
    notifyEmailWorker();
    notifyPaymentWorker();
    res.status(201).json({
      orderNumber: orderDetails.orderNumber,
      subtotal: orderDetails.subtotal,
      paymentStatus: rows[0].status,
      phone: orderDetails.phone,
      transactionReceipt: rows[0].transactionReceipt,
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Payment setup rollback failed:', rollbackError.message);
      }
    }
    if (error instanceof Error && !('code' in error)) {
      console.error('Payment setup failed after the STK request was started:', error.message);
      return res.status(500).json({
        error: 'The M-Pesa prompt may be active, but we could not finish setting up payment tracking. Please do not submit again; contact Dreams with your order reference.',
        orderNumber: orderDetails.orderNumber,
      });
    }
    console.error('Payment setup failed after the STK request was started:', error.message);
    res.status(500).json({
      error: 'The M-Pesa prompt may be active, but we could not finish setting up payment tracking. Please do not submit again; contact Dreams with your order reference.',
      orderNumber: orderDetails.orderNumber,
    });
  } finally {
    client?.release();
  }
});

app.post('/api/payments/megapay/callback', async (req, res, next) => {
  try {
    const body = req.body || {};
    const responseCode = Number(body.ResponseCode);
    const transactionId = text(body.TransactionID, 'Transaction ID', { required: true, max: 160 });
    const reference = text(body.TransactionReference, 'Transaction reference', { required: true, max: 100 });
    const phone = normalizeKenyanPhone(String(body.Msisdn || ''));
    const amount = Number(body.TransactionAmount);
    if (!Number.isInteger(responseCode)
      || !Number.isSafeInteger(amount)
      || amount < 1
      || JSON.stringify(body).length > 15_000) {
      return res.status(400).json({ error: 'Invalid MegaPay callback.' });
    }

    const { rows } = await pool.query(
      `UPDATE payments
       SET transaction_request_id = COALESCE(transaction_request_id, $2),
           callback_payload = $3::jsonb, callback_retry_at = NOW(),
           callback_locked_at = NULL
       WHERE reference = $1 AND status = 'pending'
         AND phone = $4 AND amount = $5
         AND (transaction_request_id IS NULL OR transaction_request_id = $2)
       RETURNING id`,
      [reference, transactionId, JSON.stringify(body), phone, amount],
    );
    if (!rows.length) {
      const { rows: [existing] } = await pool.query(
        'SELECT status FROM payments WHERE reference = $1',
        [reference],
      );
      if (!existing) return res.status(200).json({ status: 'ignored' });
      if (existing.status !== 'pending') return res.status(200).json({ status: 'already processed' });
      console.warn(`Ignored mismatched MegaPay callback for reference ${reference}.`);
      return res.status(200).json({ status: 'ignored' });
    }
    notifyPaymentWorker();
    res.status(200).json({ status: 'accepted' });
  } catch (error) {
    if (error instanceof Error && !('code' in error)) return res.status(400).json({ error: error.message });
    next(error);
  }
});

app.get('/api/payments/:orderNumber', async (req, res, next) => {
  try {
    const orderNumber = text(req.params.orderNumber, 'Order number', { required: true, max: 40 });
    const { rows: [payment] } = await pool.query(
      `SELECT o.order_number AS "orderNumber", p.status AS "paymentStatus",
              p.transaction_receipt AS "transactionReceipt"
       FROM orders o
       JOIN payments p ON p.order_id = o.id
       WHERE o.order_number = $1`,
      [orderNumber],
    );
    if (!payment) return res.status(404).json({ error: 'Payment was not found.' });
    res.set('Cache-Control', 'no-store');
    res.json(payment);
  } catch (error) {
    if (error instanceof Error && !('code' in error)) return res.status(400).json({ error: error.message });
    next(error);
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));

app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'), (error) => {
    if (error) next(error);
  });
});

app.use((error, _req, res, _next) => {
  if (res.headersSent) return;
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status >= 500) console.error('Request failed:', error.message);
  const message = error.type === 'entity.parse.failed'
    ? 'Request body must be valid JSON.'
    : status === 413
      ? 'Request body is too large.'
      : status >= 500
        ? 'Something went wrong while processing your request. Please try again.'
        : error.message;
  res.status(status).json({ error: message });
});

async function start() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL must be set before starting the server.');
  assertEmailConfiguration();
  assertMegaPayConfiguration();
  await initializeDatabase();
  startEmailWorker(pool);
  startPaymentWorker(pool);
  app.listen(port, () => console.log(`Dreams server listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exitCode = 1;
});
