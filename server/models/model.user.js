import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "manager"], default: "admin" },
  },
  { timestamps: true }
);

export default createHybridModel("User", userSchema, () => ({
  name: "",
  email: "",
  passwordHash: "",
  role: "admin",
}));
