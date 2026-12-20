// Tiny schema language used to sanitise everything the dashboard saves.
// 'text' = { en, ar } | 'str' | 'num' | 'bool' | 'url' | 'media' | 'secret' | [item] | { key: schema }
const HEX24 = /^[a-f\d]{24}$/i;

export class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const str = (v, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function safeUrl(v) {
  const value = str(v, 500);
  if (!value) return '';
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol) ? value : '';
  } catch {
    return '';
  }
}

export function clean(schema, value) {
  if (Array.isArray(schema)) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, 100).map((item) => clean(schema[0], item));
  }
  if (typeof schema === 'object') {
    const source = value && typeof value === 'object' ? value : {};
    return Object.fromEntries(Object.entries(schema).map(([k, s]) => [k, clean(s, source[k])]));
  }
  switch (schema) {
    case 'text':
      return { en: str(value?.en), ar: str(value?.ar) };
    case 'num': {
      const n = Number(value);
      return value === null || value === '' || !Number.isFinite(n) ? 0 : n;
    }
    case 'bool':
      return value === true;
    case 'url':
      return safeUrl(value);
    case 'media':
      return typeof value === 'string' && HEX24.test(value) ? value : null;
    default:
      return str(value);
  }
}

/** Keeps only the keys that were sent, so partial updates do not wipe other fields. */
export function cleanPartial(schema, body) {
  const keys = Object.keys(schema).filter((k) => body && Object.hasOwn(body, k));
  return Object.fromEntries(keys.map((k) => [k, clean(schema[k], body[k])]));
}

export const pickText = (v, lang) => v?.[lang] || v?.[lang === 'en' ? 'ar' : 'en'] || '';
export const strictText = (v, lang) => v?.[lang] || '';
export const isId = (v) => typeof v === 'string' && HEX24.test(v);
