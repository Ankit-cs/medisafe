export function validateAuth(values, register) {
  const errors = {};
  if (register && (values.name.trim().length < 2 || values.name.trim().length > 80)) errors.name = 'Enter a name with 2–80 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) || values.email.trim().length > 254) errors.email = 'Enter a valid email.';
  if (values.password.length < 8 || new TextEncoder().encode(values.password).length > 72) errors.password = 'Use at least 8 characters and at most 72 UTF-8 bytes.';
  return errors;
}
export function validateMedicine(values) {
  const errors = {};
  if (!values.medicineName.trim() || values.medicineName.trim().length > 100) errors.medicineName='Enter a medicine name (max 100 characters).';
  if (!values.dosage.trim() || values.dosage.trim().length > 80) errors.dosage='Enter a sample dosage (max 80 characters).';
  const parsed=new Date(values.date+'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10)!==values.date) errors.date='Choose a valid date.';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.time)) errors.time='Choose a valid time.';
  if (values.notes.trim().length>500) errors.notes='Keep notes within 500 characters.';
  return errors;
}
