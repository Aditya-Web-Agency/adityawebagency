import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const paymentSchema = new mongoose.Schema(
  {
    clientId: { type: String, default: "" },
    clientName: { type: String, default: "" },
    businessName: { type: String, default: "" },
    type: {
      type: String,
      enum: ["project", "maintenance", "addon", "commission_payout", "refund"],
      required: true,
    },
    amount: { type: Number, required: true },
    date: { type: String, required: true },
    billingMonth: { type: String, default: "" }, // e.g., "2026-12"
    method: {
      type: String,
      enum: ["UPI", "Cash", "Bank Transfer", "PhonePe", "Razorpay", "Other"],
      default: "UPI",
    },
    partnerName: { type: String, default: "" },
    notes: { type: String, default: "" },
    reference: { type: String, default: "" },
  },
  { timestamps: true }
);

export default createHybridModel("Payment", paymentSchema, () => ({
  clientId: "",
  clientName: "",
  businessName: "",
  type: "project",
  amount: 0,
  date: new Date().toISOString().slice(0, 10),
  billingMonth: "",
  method: "UPI",
  partnerName: "",
  notes: "",
  reference: "",
}));
