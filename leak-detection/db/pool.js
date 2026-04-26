// db/pool.js — MongoDB connection via Mongoose
const mongoose = require('mongoose');
const logger   = require('../utils/logger');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/darkweb_leaks';

  try {
    await mongoose.connect(uri);
    logger.info('MongoDB connected successfully.', { uri: uri.replace(/\/\/.*@/, '//<credentials>@') });
  } catch (err) {
    logger.error('MongoDB connection failed.', { message: err.message });
    throw err;
  }
};

module.exports = { connectDB, mongoose };
