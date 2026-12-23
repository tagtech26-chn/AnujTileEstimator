// Mobile rule taken from the old customer form: 10 digits starting 6-9
export const mobile = (v) => (/^[6-9]\d{9}$/.test(v) ? '' : 'Enter a valid 10-digit mobile number.');
export const email = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email address.');
export const nullIfBlank = (v) => {
  const t = String(v ?? '').trim();
  return t === '' ? null : t;
};
export const GENDERS = ['Male', 'Female', 'Other'].map((g) => ({ value: g, label: g }));
