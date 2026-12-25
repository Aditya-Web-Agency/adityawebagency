import express from "express";
import {
  listFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
} from "../controllers/controller.faq.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listFaqs);
router.post("/", requireAuth, createFaq);
router.put("/:id", requireAuth, updateFaq);
router.delete("/:id", requireAuth, deleteFaq);

export default router;
