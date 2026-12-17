
import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';

import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Medicine from './models/Medicine.js';

// Fix Node.js DNS resolution for MongoDB Atlas SRV records
dns.setServers(['8.8.8.8', '1.1.1.1']);

try {
  // Validate JWT secret
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32
  ) {
    throw new Error(
      'JWT_SECRET must be at least 32 characters.'
    );
  }

  // Validate MongoDB connection string
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Configure server/.env.');
  }

  // Connect to MongoDB Atlas
  await connectDB(process.env.MONGO_URI);

  console.log('MongoDB connected successfully!');

  // Initialize database indexes
  await Promise.all([
    User.init(),
    Medicine.init()
  ]);

  console.log('Database indexes initialized.');

  // Start Express server
  const port = Number(process.env.PORT || 5000);

  const server = createApp().listen(
    port,
    '0.0.0.0',
    () => {
      console.log(`Server listening on port ${port}`);
    }
  );

  // Graceful shutdown
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        await mongoose.disconnect();

        console.log('MongoDB disconnected.');

        process.exit(0);
      });
    });
  }

} catch (err) {
  console.error('Startup failed:', err.message);
  console.error('Error code:', err.code || 'UNKNOWN');

  await mongoose.disconnect();

  process.exitCode = 1;
}
