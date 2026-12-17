import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from '../src/models/User.js';
import Medicine from '../src/models/Medicine.js';
import { connectDB } from '../src/config/db.js';
import { buildDemoMedicines } from '../src/utils/demoSeed.js';

try {
  await connectDB(process.env.MONGO_URI);
  await Promise.all([User.init(), Medicine.init()]);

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

  await Medicine.deleteMany({ user: user._id });
  await Medicine.insertMany(buildDemoMedicines(user._id));

  console.log(`Seeded 10 sample doses for ${email} / ${password}`);
} catch (err) {
  console.error('Demo seed failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
