const mongoose = require('mongoose');
const logger = require('../utils/logger');

// console.log('MONGO_URI:', process.env.MONGO_URI);
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    logger.info(`MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected — attempting reconnect…');
    });

    mongoose.connection.on('error', (err) => {
      logger.error(`MongoDB error: ${err.message}`);
    });
  } catch (err) {
    logger.error(`MongoDB connection failed: ${err.message}`);
    // Exit only in production; in dev let the server run so you can still test auth-free endpoints
    if (process.env.NODE_ENV === 'production') process.exit(1);
  }
};

module.exports = connectDB;
