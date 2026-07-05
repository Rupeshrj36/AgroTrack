const mongoose = require('mongoose');

// Establishes connection to MongoDB using the URI from environment variables.
// Fails fast on startup if the DB is unreachable so the app never runs in a broken state.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
