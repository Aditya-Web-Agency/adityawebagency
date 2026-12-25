import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, trim: true },
    clientType: { type: String, default: "", trim: true },
    category: { type: String, default: "Business Website", trim: true },
    featured: { type: Boolean, default: false },
    shortPitch: { type: String, default: "" },
    workDone: { type: [String], default: [] },
    frameworks: { type: [String], default: [] },
    deliveryTime: { type: String, default: "7 Days" },
    budgetRange: { type: String, default: "₹6,500+" },
    clientResponse: { type: String, default: "" },
    imagePath: { type: String, default: "" },
    liveLink: { type: String, default: "" },
    accentColor: { type: String, default: "#f59e0b" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default createHybridModel("Project", projectSchema, () => ({
  title: "",
  slug: "",
  clientType: "",
  category: "Business Website",
  featured: false,
  shortPitch: "",
  workDone: [],
  frameworks: [],
  deliveryTime: "7 Days",
  budgetRange: "₹6,500+",
  clientResponse: "",
  imagePath: "",
  liveLink: "",
  accentColor: "#f59e0b",
  order: 0,
}));
