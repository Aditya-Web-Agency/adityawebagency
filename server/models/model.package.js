import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tierLabel: { type: String, default: "Standard", trim: true },
    startingPrice: { type: Number, required: true, default: 6500 },
    priceSuffix: { type: String, default: "" },
    monthlyMaintenance: { type: Number, required: true, default: 199 },
    deliveryEstimate: { type: String, default: "5–7 Days" },
    idealFor: { type: String, default: "" },
    description: { type: String, default: "" },
    features: { type: [String], default: [] },
    notIncluded: { type: [String], default: [] },
    accentColor: { type: String, default: "#f59e0b" },
    popular: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default createHybridModel("Package", packageSchema, () => ({
  name: "",
  tierLabel: "Standard",
  startingPrice: 6500,
  priceSuffix: "",
  monthlyMaintenance: 199,
  deliveryEstimate: "5–7 Days",
  idealFor: "",
  description: "",
  features: [],
  notIncluded: [],
  accentColor: "#f59e0b",
  popular: false,
  active: true,
  order: 0,
}));
