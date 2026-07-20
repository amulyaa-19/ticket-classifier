import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

export const connectDB = async (): Promise<void> => {
  try {
    // If a real DB URI exists in .env, use it. Otherwise, spin up the in-memory server.
    const mongoURI = process.env.MONGODB_URI;

    if (mongoURI) {
      await mongoose.connect(mongoURI);
      console.log(' Successfully connected to MongoDB (Cloud/Local)');
    } else {
      console.log(' Starting In-Memory MongoDB instance...');
      const mongoServer = await MongoMemoryServer.create();
      const inMemoryURI = mongoServer.getUri();
      
      await mongoose.connect(inMemoryURI);
      console.log(' Successfully connected to In-Memory MongoDB (Zero-setup mode)');
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};