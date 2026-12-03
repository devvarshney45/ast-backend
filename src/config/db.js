const mongoose = require('mongoose');

/**
 * Connects to MongoDB using MONGO_URI from environment variables.
 * Uses connection pooling for fast, reliable queries on Render.
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error(
      'MONGO_URI is missing in .env. Please add your MongoDB connection string.'
    );
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const conn = await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
  });

  console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn.connection;
}

module.exports = { connectDB };

