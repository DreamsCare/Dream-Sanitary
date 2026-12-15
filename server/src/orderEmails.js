import { enqueueEmail, getBusinessEmail } from './email.js';

const money = (amount) => `KSh ${Number(amount).toLocaleString('en-KE')}`;

export function formatOrderSummary(order) {
  return [
    `Order reference: ${order.orderNumber}`,
    ...order.products.map((product) =>
      `${product.name} (${product.size}) x ${product.quantity} @ ${money(product.unitPrice)} each: ${money(product.lineTotal)}`),
    `Products subtotal: ${money(order.subtotal)}`,
    ...(order.discountAmount ? [`First-order discount: -${money(order.discountAmount)}`] : []),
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

export async function enqueuePaymentOutcomeEmails(queryable, order, status, reason) {
  const cancelled = status === 'cancelled';
  const label = cancelled ? 'Cancelled' : 'Failed';
  const summary = [
    formatOrderSummary(order),
    `Payment status: ${label}${reason ? ` — ${reason}` : ''}`,
  ].join('\n');
  const deliveryDetails = formatDeliveryDetails(order);

  await enqueueEmail(queryable, {
    to: getBusinessEmail(),
    replyTo: order.customerEmail,
    subject: `Order ${label.toLowerCase()}: ${order.orderNumber}`,
    text: [
      cancelled
        ? 'The M-Pesa payment request was cancelled before payment completed.'
        : 'The M-Pesa payment did not complete. The order is not marked as paid.',
      '',
      summary,
      '',
      `Customer: ${order.name}`,
      `Email: ${order.customerEmail}`,
      `Phone: ${order.phone}`,
      ...deliveryDetails.split('\n'),
    ].join('\n'),
  });

  await enqueueEmail(queryable, {
    to: order.customerEmail,
    subject: `Order ${label.toLowerCase()}: ${order.orderNumber}`,
    text: [
      `Hello ${order.name},`,
      '',
      cancelled
        ? `Your M-Pesa payment request was cancelled and the order was not completed. Please contact Dreams Support at ${getBusinessEmail()} with this order reference.`
        : `Your M-Pesa payment did not complete and the order is not marked as paid. This can happen if the PIN was incorrect or the prompt was cancelled. Please contact Dreams Support at ${getBusinessEmail()} with this order reference.`,
      '',
      summary,
      '',
      ...deliveryDetails.split('\n'),
      '',
      'Dreams Period Panties',
    ].join('\n'),
  });
}
