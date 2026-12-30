import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const addonSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    kind: { type: String, enum: ["once", "monthly"], default: "once" },
    price: { type: Number, required: true, default: 0, min: 0 },
    note: { type: String, default: "", trim: true },
    icon: { type: String, default: "Sparkles" },
    accent: { type: String, default: "#38bdf8" },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default createHybridModel("Addon", addonSchema);
