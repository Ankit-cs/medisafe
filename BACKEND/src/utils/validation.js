// Date-only values use UTC midnight in MongoDB; the UI interprets the date as a local calendar day.
export function isDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export const isTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
export const isEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const isPassword = value => typeof value === 'string' && value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
export function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}
export function medicineInput(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw httpError(400, 'Invalid medicine data.');
  const fields = [['medicineName', 100], ['dosage', 80]];
  const cleaned = {};
  for (const [key, max] of fields) {
    const value = body[key];
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
      throw httpError(400, key === 'medicineName' ? 'Medicine name is required (max 100 characters).' : 'Dosage is required (max 80 characters).');
    cleaned[key] = value.trim();
  }
  if (!isDateOnly(body.date)) throw httpError(400, 'Enter a valid date (YYYY-MM-DD).');
  if (!isTime(body.time)) throw httpError(400, 'Enter a valid time (HH:MM, 24-hour).');
  if (body.notes !== undefined && (typeof body.notes !== 'string' || body.notes.trim().length > 500))
    throw httpError(400, 'Notes must be text of at most 500 characters.');
  return { ...cleaned, date: new Date(body.date + 'T00:00:00.000Z'), time: body.time, notes: (body.notes ?? '').trim() };
}
