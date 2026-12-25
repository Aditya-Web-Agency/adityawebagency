import express from "express";
import {
  listPayments,
  createPayment,
  deletePayment,
  exportPaymentsCsv,
} from "../controllers/controller.payment.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.use(requireAuth);
router.get("/export/csv", exportPaymentsCsv);
router.get("/", listPayments);
router.post("/", createPayment);
router.delete("/:id", deletePayment);

export default router;
