export function formatDate(value, withTime = false) {
  if (!value) return '-';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '-';
  const opts = { day: '2-digit', month: 'short', year: 'numeric' };
  if (withTime) Object.assign(opts, { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleString('en-IN', opts);
}

/** yyyy-MM-dd for <input type="date"> */
export function toDateInput(value) {
  const d = value ? new Date(value) : new Date();
  if (isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const dash = (v) => (v === null || v === undefined || v === '' ? '-' : v);

/** Backend (System.Text.Json) lower-cases the first letter of each property.
 *  Normalise to the PascalCase / underscore names used by the models & DTOs. */
export function pascalKeys(obj) {
  if (Array.isArray(obj)) return obj.map(pascalKeys);
  if (obj && typeof obj === 'object' && !(obj instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k.charAt(0).toUpperCase() + k.slice(1)] = v;
    return out;
  }
  return obj;
}

export const blockMinusE = (e) => {
  if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault();
};
