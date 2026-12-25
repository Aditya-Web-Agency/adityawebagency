import mongoose from "mongoose";

export function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

export function getDbMode() {
  return isMongoConnected() ? "mongodb" : "disconnected";
}

export async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    throw new Error("MONGO_URI is required in server/.env to connect to MongoDB Atlas.");
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });
  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
  return true;
}

export function createHybridModel(name, schema) {
  return mongoose.models[name] || mongoose.model(name, schema);
}
