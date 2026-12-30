import express from "express";
import { getOverviewAnalytics } from "../controllers/controller.analytics.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.use(requireDeveloper);
router.get("/overview", getOverviewAnalytics);

export default router;
