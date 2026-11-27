import { enqueueEmail, getBusinessEmail } from './email.js';

const money = (amount) => `KSh ${Number(amount).toLocaleString('en-KE')}`;

export function formatOrderSummary(order) {
  return [
    `Order reference: ${order.orderNumber}`,
    ...order.products.map((product) =>
      `${product.name} (${product.size}) x ${product.quantity} @ ${money(product.unitPrice)} each: ${money(product.lineTotal)}`),
    `Products subtotal: ${money(order.subtotal)}`,
    `Delivery zone: ${order.deliveryZoneLabel}`,
    `Delivery fee: ${order.deliveryFee ? money(order.deliveryFee) : 'Free'}`,
    `Total: ${money(order.total)}`,
  ].join('\n');
}

export function formatDeliveryDetails(order) {
  return [
    `Delivery address: ${order.deliveryCounty}, ${order.deliveryTown}, ${order.deliveryArea}, ${order.deliveryLandmark}`,
    `Recipient: ${order.recipientName}`,
    `Recipient phone: ${order.recipientPhone}`,
    `Delivery instructions: ${order.deliveryNotes || 'None'}`,
    'Expected delivery: 1–2 business days',
  ].join('\n');
}

export async function enqueuePaymentFailureEmail(queryable, order, reason) {
  await enqueueEmail(queryable, {
    to: getBusinessEmail(),
    replyTo: order.customerEmail,
    subject: `Payment failed for order ${order.orderNumber}`,
    text: [
      `Payment status: Failed${reason ? ` — ${reason}` : ''}`,
      '',
      formatOrderSummary(order),
      '',
      `Customer: ${order.name}`,
      `Email: ${order.customerEmail}`,
      `Phone: ${order.phone}`,
      ...formatDeliveryDetails(order).split('\n'),
    ].join('\n'),
  });
}
