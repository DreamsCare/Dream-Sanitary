import { text } from './validation.js';

export const deliveryZones = Object.freeze({
  'nairobi-cbd': { label: 'Nairobi CBD', fee: 0 },
  'nairobi-other': { label: 'Other Nairobi', fee: 300 },
  'nairobi-metro': { label: 'Nairobi Metropolitan', fee: 350 },
  'rest-of-kenya': { label: 'Other parts of Kenya', fee: 400 },
});

export function resolveDeliveryZone(value) {
  const key = text(value, 'Delivery zone', { required: true, max: 40 });
  const zone = deliveryZones[key];
  if (!zone) throw new Error('Choose a valid delivery zone.');
  return { key, ...zone };
}
