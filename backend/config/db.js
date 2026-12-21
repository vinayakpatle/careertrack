import mongoose from 'mongoose';

export const connectDB = async (uri) => {
  if (!uri) {
    throw new Error('MONGO_URI is not defined. Please provide a valid MongoDB connection string.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  }

  return conn;
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
};
