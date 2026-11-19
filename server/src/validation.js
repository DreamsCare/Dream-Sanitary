const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function text(value, field, { required = false, max = 500, min = 0 } = {}) {
  if (typeof value !== 'string') {
    if (required) throw new Error(`${field} is required.`);
    return '';
  }
  const normalized = value.trim();
  if (required && !normalized) throw new Error(`${field} is required.`);
  if (normalized.length > max) throw new Error(`${field} must be ${max} characters or fewer.`);
  if (normalized.length < min) throw new Error(`${field} must be at least ${min} characters.`);
  return normalized;
}

export function email(value) {
  const normalized = text(value, 'Email address', { required: true, max: 254 });
  if (!emailPattern.test(normalized)) throw new Error('Enter a valid email address.');
  return normalized.toLowerCase();
}

export function consent(value) {
  if (value !== true) throw new Error('Please accept the privacy notice to continue.');
  return true;
}
