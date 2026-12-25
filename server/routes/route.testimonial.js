import express from "express";
import {
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "../controllers/controller.testimonial.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listTestimonials);
router.post("/", requireAuth, createTestimonial);
router.put("/:id", requireAuth, updateTestimonial);
router.delete("/:id", requireAuth, deleteTestimonial);

export default router;
