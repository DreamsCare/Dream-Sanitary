import assert from 'node:assert/strict';
import test from 'node:test';
import {
  enqueuePaymentOutcomeEmails, formatDeliveryDetails, formatOrderSummary,
} from '../src/orderEmails.js';

const order = {
  orderNumber: 'DR-ORDER-1',
  products: [{ name: 'Dreams S/M Period Panties', size: 'S/M', quantity: 2, unitPrice: 750, lineTotal: 1500 }],
  subtotal: 1500,
  deliveryZoneLabel: 'Other Nairobi',
  deliveryFee: 300,
  total: 1800,
  deliveryCounty: 'Nairobi',
  deliveryTown: 'Nairobi',
  deliveryArea: 'Westlands',
  deliveryLandmark: 'ABC Place',
  recipientName: 'Customer',
  recipientPhone: '254712345678',
  deliveryNotes: 'Call on arrival',
};

test('order email summary includes line pricing, delivery fee and full total', () => {
  const summary = formatOrderSummary(order);
  assert.match(summary, /x 2 @ KSh 750 each: KSh 1,500/);
  assert.match(summary, /Products subtotal: KSh 1,500/);
  assert.match(summary, /Delivery fee: KSh 300/);
  assert.match(summary, /Total: KSh 1,800/);
});

test('order email summary includes an eligible first-order discount', () => {
  const summary = formatOrderSummary({ ...order, discountAmount: 105, total: 1695 });
  assert.match(summary, /First-order discount: -KSh 105/);
  assert.match(summary, /Total: KSh 1,695/);
});

test('delivery email details include address, recipient and delivery estimate', () => {
  const details = formatDeliveryDetails(order);
  assert.match(details, /Nairobi, Nairobi, Westlands, ABC Place/);
  assert.match(details, /Recipient: Customer/);
  assert.match(details, /Recipient phone: 254712345678/);
  assert.match(details, /Expected delivery: 1–2 business days/);
});

test('payment cancellation queues complete notifications for customer and business', async () => {
  const previousEmailTo = process.env.EMAIL_TO;
  process.env.EMAIL_TO = 'team@example.test';
  const messages = [];
  const queryable = {
    query: async (_query, values) => {
      messages.push(values);
      return { rows: [] };
    },
  };

  try {
    await enqueuePaymentOutcomeEmails(queryable, {
      ...order,
      name: 'Customer',
      customerEmail: 'customer@example.test',
      phone: '254712345678',
    }, 'cancelled', 'Cancelled by user');
  } finally {
    if (previousEmailTo === undefined) delete process.env.EMAIL_TO;
    else process.env.EMAIL_TO = previousEmailTo;
  }

  assert.equal(messages.length, 2);
  assert.deepEqual(messages.map(([recipient]) => recipient), ['team@example.test', 'customer@example.test']);
  for (const [, , subject, body] of messages) {
    assert.equal(subject, 'Order cancelled: DR-ORDER-1');
    assert.match(body, /Payment status: Cancelled — Cancelled by user/);
    assert.match(body, /x 2 @ KSh 750 each: KSh 1,500/);
    assert.match(body, /Delivery fee: KSh 300/);
    assert.match(body, /Total: KSh 1,800/);
    assert.match(body, /Nairobi, Nairobi, Westlands, ABC Place/);
  }
  assert.match(messages[1][3], /Please contact Dreams Support at team@example\.test/);
});
