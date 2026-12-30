import express from "express";
import { getSettings, updateSettings } from "../controllers/controller.settings.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", getSettings);
router.put("/", requireDeveloper, updateSettings);

export default router;
