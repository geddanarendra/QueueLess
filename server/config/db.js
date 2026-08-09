const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/queueless';
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
  } catch (error) {
    console.log(`[MongoDB Local/Atlas Connection Warning]: ${error.message}`);
    console.log('[MongoDB Fallback]: Launching in-memory MongoDB server for seamless zero-setup execution...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create({
        binary: { version: '7.0.5' },
        instance: { port: 27017, dbName: 'queueless' }
      });
      const memoryUri = mongoServer.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`[MongoDB Connected via MongoMemoryServer]: ${memoryUri}`);

      // Automatically seed demo data into memory server
      const { seedDatabaseInternal } = require('../utils/seed');
      if (seedDatabaseInternal) {
        await seedDatabaseInternal();
      }
    } catch (fallbackError) {
      console.error(`[MongoDB Connection Error]: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;

