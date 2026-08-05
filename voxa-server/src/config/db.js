const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connStr = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/voxa_db';
    await mongoose.connect(connStr);
    console.log(`[MongoDB Connected] Host: ${mongoose.connection.host}`);
  } catch (err) {
    console.warn('[MongoDB Warning] Could not connect to MongoDB instance. Operating with fallback storage mode.', err.message);
  }
};

module.exports = connectDB;
