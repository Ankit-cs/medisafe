import mongoose from 'mongoose';
import { isEmail } from '../utils/validation.js';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, validate: isEmail },
  // Stored as a bcrypt hash, never as plaintext. Hidden in normal queries.
  password: { type: String, required: true, select: false, minlength: 60, maxlength: 60 }
}, { timestamps: true });
export default mongoose.model('User', userSchema);
