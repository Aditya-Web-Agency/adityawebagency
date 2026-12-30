import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "developer", "sales"], default: "developer" },
    phone: { type: String, default: "", trim: true },
    commissionRate: { type: Number, default: 15, min: 0, max: 100 },
    active: { type: Boolean, default: true },
    notes: { type: String, default: "", trim: true },
    createdBy: { type: String, default: "" },
  },
  { timestamps: true }
);

export default createHybridModel("User", userSchema);
