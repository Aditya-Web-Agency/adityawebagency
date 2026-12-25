import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true },
    category: { type: String, default: "General" },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default createHybridModel("Faq", faqSchema, () => ({
  question: "",
  answer: "",
  category: "General",
  order: 0,
  active: true,
}));
