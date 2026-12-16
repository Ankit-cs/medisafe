import mongoose from 'mongoose';
import { isTime } from '../utils/validation.js';
const medicineSchema = new mongoose.Schema({
  medicineName: { type: String, required: true, trim: true, maxlength: 100 },
  dosage: { type: String, required: true, trim: true, maxlength: 80 },
  date: { type: Date, required: true, validate: date => date.getUTCHours() === 0 && date.getUTCMinutes() === 0 && date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0 },
  time: { type: String, required: true, validate: isTime },
  notes: { type: String, trim: true, maxlength: 500, default: '' },
  status: { type: String, enum: ['Pending', 'Taken'], default: 'Pending' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true }
}, { timestamps: true });
// User-first index supports filtering and chronological results.
medicineSchema.index({ user: 1, date: 1, time: 1 });
export default mongoose.model('Medicine', medicineSchema);
