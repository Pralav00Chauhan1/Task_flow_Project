import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Skips connection if MONGO_URI is not configured yet so the foundation server can still boot.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.warn('MONGO_URI is not set. Skipping database connection.');
    return null;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
