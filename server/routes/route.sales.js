import express from "express";
import {
  getSalesOverview,
  listSalesLeads,
  createSalesLead,
  updateSalesLead,
  deleteSalesLead,
  passLeadToDeveloper,
  listPassedDeals,
  acceptDealHandoff,
} from "../controllers/controller.sales.js";
import { requireAuth, requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.use(requireAuth);
router.get("/overview", getSalesOverview);
router.get("/leads", listSalesLeads);
router.post("/leads", createSalesLead);
router.put("/leads/:id", updateSalesLead);
router.delete("/leads/:id", deleteSalesLead);
router.post("/leads/:id/pass", passLeadToDeveloper);
router.get("/deals", listPassedDeals);
router.post("/deals/:clientId/accept", requireDeveloper, acceptDealHandoff);

export default router;
