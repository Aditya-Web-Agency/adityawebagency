import mongoose from "mongoose";
import { createJsonModel } from "../utils/jsonStore.js";

let mongoConnected = false;

export function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export function getDbMode() {
  return isMongoConnected() ? "mongodb" : "local-json";
}

export async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    mongoConnected = false;
    console.log(
      "[DB] MONGO_URI not set — using persisted local JSON store in server/data/. Set MONGO_URI in server/.env for MongoDB Atlas."
    );
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 6000,
    });
    mongoConnected = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    mongoConnected = false;
    console.warn(
      `[DB] MongoDB connection failed (${err.message}). Falling back to persisted local JSON store in server/data/.`
    );
    return false;
  }
}

export function createHybridModel(name, schema, defaultsFactory = () => ({})) {
  const mongooseModel = mongoose.models[name] || mongoose.model(name, schema);
  const jsonModel = createJsonModel(name, defaultsFactory);

  const pick = () => (isMongoConnected() ? mongooseModel : jsonModel);

  return {
    find: (...args) => pick().find(...args),
    findOne: (...args) => pick().findOne(...args),
    findById: (...args) => pick().findById(...args),
    create: (...args) => pick().create(...args),
    insertMany: (...args) => pick().insertMany(...args),
    findByIdAndUpdate: (...args) => pick().findByIdAndUpdate(...args),
    findOneAndUpdate: (...args) => pick().findOneAndUpdate(...args),
    findByIdAndDelete: (...args) => pick().findByIdAndDelete(...args),
    deleteMany: (...args) => pick().deleteMany(...args),
    countDocuments: (...args) => pick().countDocuments(...args),
    mongooseModel,
  };
}
