import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const inquirySchema = new mongoose.Schema(
  {
    inquiryType: {
      type: String,
      enum: ["project", "meeting", "sales_agent"],
      default: "project",
    },
    name: { type: String, required: true, trim: true },
    businessName: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    city: { type: String, default: "", trim: true },
    serviceInterest: { type: String, default: "Website Development" },
    packageInterest: { type: String, default: "Starter Launch (₹6,500)" },
    budget: { type: String, default: "" },
    message: { type: String, default: "" },

    // Scheduled Call / Face-to-Face Online Meeting fields
    meetingMode: { type: String, default: "", trim: true },
    meetingDate: { type: String, default: "", trim: true },
    meetingTime: { type: String, default: "", trim: true },

    // Sales Agent Application fields
    experience: { type: String, default: "", trim: true },
    upiId: { type: String, default: "", trim: true },
    proposedCommissionRate: { type: Number, default: 10 },
    approvedSalesUserId: { type: String, default: "" },

    // Tracking & attribution fields (WhatsApp Catalogue / package links / UTM)
    sourceChannel: { type: String, default: "", trim: true },
    sourceUrl: { type: String, default: "", trim: true },
    catalogueItemCode: { type: String, default: "", trim: true },

    status: {
      type: String,
      enum: [
        "New",
        "Scheduled",
        "Completed",
        "Contacted",
        "Proposal Sent",
        "Won",
        "Lost",
        "Verified",
        "Rejected",
      ],
      default: "New",
    },
    notes: { type: String, default: "" },
    convertedClientId: { type: String, default: "" },
  },
  { timestamps: true }
);

export default createHybridModel("Inquiry", inquirySchema, () => ({
  inquiryType: "project",
  name: "",
  businessName: "",
  phone: "",
  email: "",
  city: "",
  serviceInterest: "Website Development",
  packageInterest: "Starter Launch (₹6,500)",
  budget: "",
  message: "",
  meetingMode: "",
  meetingDate: "",
  meetingTime: "",
  experience: "",
  upiId: "",
  proposedCommissionRate: 10,
  approvedSalesUserId: "",
  sourceChannel: "",
  sourceUrl: "",
  catalogueItemCode: "",
  status: "New",
  notes: "",
  convertedClientId: "",
}));
