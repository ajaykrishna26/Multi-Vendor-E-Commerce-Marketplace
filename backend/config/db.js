const mongoose = require("mongoose");
let mongodInstance = null;

const startInMemoryMongo = async () => {
  try {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    mongodInstance = await MongoMemoryServer.create();
    const uri = mongodInstance.getUri();
    console.log("Started in-memory MongoDB");
    return uri;
  } catch (err) {
    console.error("Failed to start in-memory MongoDB:", err.message);
    throw err;
  }
};

const connectDB = async () => {
  let uri = process.env.MONGO_URI || "mongodb://localhost:27017/multivendor";
  let inMemory = false;
  try {
    // Try primary Mongo first
    try {
      await mongoose.connect(uri);
      console.log("MongoDB Connected");
      return { inMemory: false };
    } catch (err) {
      console.warn("Primary Mongo connection failed, falling back to in-memory Mongo:", err.message);
    }

    // Start in-memory Mongo and connect
    uri = await startInMemoryMongo();
    await mongoose.connect(uri);
    inMemory = true;
    console.log("MongoDB Connected (in-memory)");
    return { inMemory };
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    // Allow server to keep running even if DB isn't available.
    return { inMemory };
  }
};

process.on('SIGINT', async () => {
  if (mongodInstance) {
    await mongodInstance.stop();
  }
  process.exit(0);
});

module.exports = connectDB;
