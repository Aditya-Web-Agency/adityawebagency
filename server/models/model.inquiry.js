import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    businessName: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    city: { type: String, default: "", trim: true },
    serviceInterest: { type: String, default: "Website Development" },
    packageInterest: { type: String, default: "Starter Launch (₹6,500)" },
    budget: { type: String, default: "" },
    message: { type: String, default: "" },
    status: {
      type: String,
      enum: ["New", "Contacted", "Proposal Sent", "Won", "Lost"],
      default: "New",
    },
    notes: { type: String, default: "" },
    convertedClientId: { type: String, default: "" },
  },
  { timestamps: true }
);

export default createHybridModel("Inquiry", inquirySchema, () => ({
  name: "",
  businessName: "",
  phone: "",
  email: "",
  city: "",
  serviceInterest: "Website Development",
  packageInterest: "Starter Launch (₹6,500)",
  budget: "",
  message: "",
  status: "New",
  notes: "",
  convertedClientId: "",
}));
