import express from "express";
import {
  submitInquiry,
  listInquiries,
  updateInquiry,
  deleteInquiry,
  convertInquiryToClient,
} from "../controllers/controller.inquiry.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.post("/", submitInquiry);
router.get("/", requireDeveloper, listInquiries);
router.put("/:id", requireDeveloper, updateInquiry);
router.delete("/:id", requireDeveloper, deleteInquiry);
router.post("/:id/convert", requireDeveloper, convertInquiryToClient);

export default router;
