const mongoose = require('mongoose');
const { seedAll } = require('./seeder');

const connectDB = async () => {
  let connected = false;

  // 1. Try Atlas first
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    connected = true;
  } catch (atlasError) {
    console.warn(`⚠️  Atlas unavailable: ${atlasError.message}`);
    console.log('🔄 Falling back to in-memory MongoDB...');
  }

  // 2. Fallback: in-memory MongoDB (data resets on restart)
  if (!connected) {
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`✅ In-Memory MongoDB started: ${conn.connection.host}`);
      console.log('⚠️  NOTE: Data will be lost on server restart.');
      console.log('   Fix: Whitelist your IP (125.18.119.194) on MongoDB Atlas.');
      connected = true;
    } catch (memError) {
      console.error(`❌ Failed to start in-memory MongoDB: ${memError.message}`);
      process.exit(1);
    }
  }

  if (connected) {
    await seedAll();
  }
};

module.exports = connectDB;
