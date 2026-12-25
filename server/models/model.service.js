import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const serviceSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, trim: true },
    number: { type: String, default: "01" },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    description: { type: String, default: "" },
    startingPrice: { type: String, default: "From ₹6,500" },
    billingType: { type: String, default: "Package + ₹199/mo" },
    deliverables: { type: [String], default: [] },
    idealFor: { type: String, default: "" },
    icon: { type: String, default: "Globe" },
    accentColor: { type: String, default: "#f59e0b" },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default createHybridModel("Service", serviceSchema, () => ({
  slug: "",
  number: "01",
  title: "",
  subtitle: "",
  description: "",
  startingPrice: "From ₹6,500",
  billingType: "Package + ₹199/mo",
  deliverables: [],
  idealFor: "",
  icon: "Globe",
  accentColor: "#f59e0b",
  order: 0,
  active: true,
}));
