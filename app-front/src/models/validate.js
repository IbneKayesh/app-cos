/** Shared helpers for the model files in this folder. Each model is an object: field name -> rules. */

const TODAY = new Set(['today', '@today']);
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const NUMBER_TYPES = new Set(['number', 'decimal']);

function today() {
  return new Date().toISOString().slice(0, 10);
}

function resolveDefault(value) {
  return TODAY.has(value) ? today() : value;
}

function isEmpty(value) {
  return value === undefined || value === null || value === '';
}

/** Builds form values from a record, the model fields and their defaults. */
export function toFormValues(record = {}, fields = {}, defaults = {}) {
  const merged = { ...defaults, ...record };
  const values = {};

  for (const [name, field] of Object.entries(fields)) {
    const raw = resolveDefault(merged[name] ?? field.default);
    if (isEmpty(raw)) {
      values[name] = '';
    } else if (field.type === 'date') {
      values[name] = String(raw).slice(0, 10);
    } else {
      values[name] = String(raw);
    }
  }

  return values;
}

/** Returns an error message for one field value, or null when the value is valid. */
export function validateField(name, field, raw) {
  const label = field.label || name;

  if (field.required && isEmpty(raw)) return `${label} is required`;
  if (isEmpty(raw)) return null;

  const text = String(raw).trim();

  if (NUMBER_TYPES.has(field.type)) {
    const value = Number(text);
    if (Number.isNaN(value)) return `${label} must be a number`;
    if (field.min !== undefined && value < field.min) {
      return `${label} must be at least ${field.min}`;
    }
    if (field.max !== undefined && value > field.max) {
      return `${label} must be at most ${field.max}`;
    }
    return null;
  }

  if (field.type === 'email' && !EMAIL_PATTERN.test(text)) {
    return `${label} is not a valid email`;
  }

  if (field.minLength && text.length < field.minLength) {
    return `${label} must be at least ${field.minLength} characters`;
  }
  if (field.maxLength && text.length > field.maxLength) {
    return `${label} must be at most ${field.maxLength} characters`;
  }

  return null;
}

/** Returns the error messages for all fields, in model order. */
export function validateFields(fields = {}, values = {}) {
  return Object.entries(fields)
    .map(([name, field]) => validateField(name, field, values[name]))
    .filter(Boolean);
}

/** Builds the request body: empty values become null and numbers become numbers. */
export function toPayload(fields = {}, values = {}) {
  const payload = {};

  for (const [name, field] of Object.entries(fields)) {
    const raw = values[name];
    if (isEmpty(raw)) {
      payload[name] = null;
    } else if (NUMBER_TYPES.has(field.type)) {
      payload[name] = Number(raw);
    } else {
      payload[name] = raw;
    }
  }

  return payload;
}
