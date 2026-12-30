import express from "express";
import {
  listFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
} from "../controllers/controller.faq.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listFaqs);
router.post("/", requireDeveloper, createFaq);
router.put("/:id", requireDeveloper, updateFaq);
router.delete("/:id", requireDeveloper, deleteFaq);

export default router;
