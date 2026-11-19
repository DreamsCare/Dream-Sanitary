import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { initializeDatabase, pool } from './db.js';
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
    await pool.query(
      `INSERT INTO inquiries (type, name, email, phone, details, privacy_consent)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
      [type, name, contactEmail, phone, JSON.stringify(details), privacyConsent],
    );
    res.status(201).json({ message: 'Enquiry received.' });
  } catch (error) {
    if (error instanceof Error && !('code' in error)) return res.status(400).json({ error: error.message });
    next(error);
  }
});

app.post('/api/orders', async (req, res, next) => {
  const client = await pool.connect().catch(next);
  if (!client) return;
  let transactionStarted = false;
  try {
    const body = req.body || {};
    consent(body.consent);
    const customer = body.customer || {};
    const name = text(customer.name, 'Name', { required: true, max: 120 });
    const customerEmail = email(customer.email);
    const phone = text(customer.phone, 'Phone number', { required: true, max: 40, min: 7 });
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

    await client.query('BEGIN');
    transactionStarted = true;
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

    const orderNumber = `DR-${crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase()}`;
    const { rows: [order] } = await client.query(
      `INSERT INTO orders
        (order_number, customer_name, customer_email, customer_phone, delivery_address, delivery_notes, subtotal, privacy_consent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
       RETURNING id`,
      [orderNumber, name, customerEmail, phone, deliveryAddress, deliveryNotes, subtotal],
    );
    for (const product of products) {
      const quantity = quantities.get(product.id);
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, product_size, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [order.id, product.id, product.name, product.size, quantity, product.price, product.price * quantity],
      );
    }
    await client.query('COMMIT');
    transactionStarted = false;
    res.status(201).json({ orderNumber, subtotal });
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
  } finally {
    client.release();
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
  await initializeDatabase();
  app.listen(port, () => console.log(`Dreams server listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exitCode = 1;
});
