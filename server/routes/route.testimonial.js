import express from "express";
import {
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "../controllers/controller.testimonial.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listTestimonials);
router.post("/", requireDeveloper, createTestimonial);
router.put("/:id", requireDeveloper, updateTestimonial);
router.delete("/:id", requireDeveloper, deleteTestimonial);

export default router;
