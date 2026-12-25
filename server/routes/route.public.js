import express from "express";
import { getBootstrap, getHealth } from "../controllers/controller.public.js";
import { submitInquiry } from "../controllers/controller.inquiry.js";

const router = express.Router();

router.get("/health", getHealth);
router.get("/bootstrap", getBootstrap);
router.post("/inquiries", submitInquiry);

export default router;
