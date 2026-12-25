import express from "express";
import { getOverviewAnalytics } from "../controllers/controller.analytics.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.use(requireAuth);
router.get("/overview", getOverviewAnalytics);

export default router;
