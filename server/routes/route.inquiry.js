import express from "express";
import {
  submitInquiry,
  listInquiries,
  updateInquiry,
  deleteInquiry,
  convertInquiryToClient,
} from "../controllers/controller.inquiry.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.post("/", submitInquiry);
router.get("/", requireAuth, listInquiries);
router.put("/:id", requireAuth, updateInquiry);
router.delete("/:id", requireAuth, deleteInquiry);
router.post("/:id/convert", requireAuth, convertInquiryToClient);

export default router;
