import express from "express";
import { getSettings, updateSettings } from "../controllers/controller.settings.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", getSettings);
router.put("/", requireAuth, updateSettings);

export default router;
