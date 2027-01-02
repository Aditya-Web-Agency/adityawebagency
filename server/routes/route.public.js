import express from "express";
import { getBootstrap, getHealth, trackPublicEvent } from "../controllers/controller.public.js";
import { submitInquiry } from "../controllers/controller.inquiry.js";

const router = express.Router();

router.get("/health", getHealth);
router.get("/bootstrap", getBootstrap);
router.post("/inquiries", submitInquiry);
router.post("/track", trackPublicEvent);

export default router;
