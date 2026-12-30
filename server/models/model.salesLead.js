import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const salesLeadSchema = new mongoose.Schema(
  {
    salesUserId: { type: String, required: true, index: true },
    salesUserName: { type: String, default: "", trim: true },
    salesEmail: { type: String, default: "", trim: true },

    clientName: { type: String, required: true, trim: true },
    businessName: { type: String, default: "", trim: true },
    phone: { type: String, required: true, trim: true },
    whatsapp: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    city: { type: String, default: "Midnapore", trim: true },
    businessCategory: { type: String, default: "Cafe / Restaurant", trim: true },

    packageName: { type: String, default: "Frontend Website", trim: true },
    selectedModules: { type: [String], default: [] },
    requirements: { type: String, default: "", trim: true },
    referenceLinks: { type: String, default: "", trim: true },
    assetsReady: { type: String, default: "To be collected", trim: true },
    expectedTimeline: { type: String, default: "7–10 Days", trim: true },

    dealAmount: { type: Number, default: 6500, min: 0 },
    advanceAmount: { type: Number, default: 0, min: 0 },
    monthlyFee: { type: Number, default: 199, min: 0 },
    gbpIncluded: { type: Boolean, default: false },
    paymentMethod: { type: String, default: "UPI" },

    commissionRate: { type: Number, default: 15, min: 0, max: 100 },
    commissionAmount: { type: Number, default: 0, min: 0 },

    status: {
      type: String,
      enum: [
        "New Lead",
        "Called",
        "Interested",
        "Demo Scheduled",
        "Proposal Sent",
        "Passed to Developer",
        "Lost",
      ],
      default: "New Lead",
    },
    followUpDate: { type: String, default: "" },
    callNotes: { type: String, default: "", trim: true },
    callCount: { type: Number, default: 0 },

    handoffStatus: {
      type: String,
      enum: [
        "Not Passed",
        "Pending Developer",
        "Accepted by Developer",
        "In Build",
        "Delivered",
      ],
      default: "Not Passed",
    },
    handoffAt: { type: String, default: "" },
    convertedClientId: { type: String, default: "" },
  },
  { timestamps: true }
);

export default createHybridModel("SalesLead", salesLeadSchema);
