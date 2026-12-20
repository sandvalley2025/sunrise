import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDb(uri = env.mongoUri, attempts = 5) {
  if (!uri) throw new Error('MONGO_URI is not set (see backend/.env.example)');
  for (let i = 1; ; i += 1) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      return;
    } catch (error) {
      if (i >= attempts) throw error;
      console.warn(`MongoDB connection failed (${i}/${attempts}): ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, i * 2000));
    }
  }
}
