import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const techStackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      enum: ["Frontend", "Backend", "Database", "Hosting", "Media", "Marketing", "Payment", "Tools"],
      default: "Tools",
    },
    color: { type: String, default: "#f59e0b" },
    isPermanent: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default createHybridModel("TechStack", techStackSchema, () => ({
  name: "",
  category: "Tools",
  color: "#f59e0b",
  isPermanent: true,
}));
