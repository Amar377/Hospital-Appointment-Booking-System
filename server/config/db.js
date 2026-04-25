/** MongoDB connection helper (Mongoose). */

import mongoose from 'mongoose';

export async function connectDB(mongoUri = process.env.MONGO_URI) {
  if (!mongoUri) {
    throw new Error('Missing MONGO_URI env var');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
  return mongoose.connection;
}
