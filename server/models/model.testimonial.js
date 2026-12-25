import mongoose from "mongoose";
import { createHybridModel } from "../config/db.js";

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    business: { type: String, default: "", trim: true },
    stars: { type: Number, min: 1, max: 5, default: 5 },
    review: { type: String, default: "" },
    featured: { type: Boolean, default: true },
    source: { type: String, default: "Google Review" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default createHybridModel("Testimonial", testimonialSchema, () => ({
  name: "",
  business: "",
  stars: 5,
  review: "",
  featured: true,
  source: "Google Review",
  order: 0,
}));
