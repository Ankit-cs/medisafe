import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ensureDemoMedicines } from '../utils/demoSeed.js';
import { isEmail, isPassword, httpError } from '../utils/validation.js';

function session(user) {
  return {
    token: jwt.sign({}, process.env.JWT_SECRET, { subject: user._id.toString(), expiresIn: '2h', algorithm: 'HS256' }),
    user: { id: user._id.toString(), name: user.name, email: user.email }
  };
}

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) throw httpError(400, 'Name must be 2–80 characters.');
  if (!isEmail(normalizedEmail)) throw httpError(400, 'Enter a valid email address.');
  if (!isPassword(password)) throw httpError(400, 'Password must be at least 8 characters and at most 72 UTF-8 bytes.');
  if (await User.exists({ email: normalizedEmail })) throw httpError(409, 'An account with that email already exists.');
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12) });
  if (normalizedEmail === 'demo@example.com') {
    await ensureDemoMedicines(user._id);
  }
  res.status(201).json(session(user));
}
export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!isEmail(normalizedEmail) || !isPassword(password)) throw httpError(401, 'Invalid email or password.');
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw httpError(401, 'Invalid email or password.');
  if (normalizedEmail === 'demo@example.com') {
    await ensureDemoMedicines(user._id);
  }
  res.json(session(user));
}

export async function demoLogin(req, res) {
  const email = 'demo@example.com';
  const password = 'DemoUser@123';
  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: 'Demo Student',
        password: await bcrypt.hash(password, 12),
      },
      $setOnInsert: { email },
    },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );
  await ensureDemoMedicines(user._id);
  res.json(session(user));
}
