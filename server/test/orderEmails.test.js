import assert from 'node:assert/strict';
import test from 'node:test';
import { formatDeliveryDetails, formatOrderSummary } from '../src/orderEmails.js';

const order = {
  orderNumber: 'DR-ORDER-1',
  products: [{ name: 'Dreams S/M Sanitary Panties', size: 'S/M', quantity: 2, unitPrice: 750, lineTotal: 1500 }],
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

test('delivery email details include address, recipient and delivery estimate', () => {
  const details = formatDeliveryDetails(order);
  assert.match(details, /Nairobi, Nairobi, Westlands, ABC Place/);
  assert.match(details, /Recipient: Customer/);
  assert.match(details, /Recipient phone: 254712345678/);
  assert.match(details, /Expected delivery: 1–2 business days/);
});
