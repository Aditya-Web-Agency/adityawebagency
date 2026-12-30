import express from "express";
import {
  listClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  completeAndCollect,
  collectMaintenance,
  payCommission,
} from "../controllers/controller.client.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.use(requireDeveloper);
router.get("/", listClients);
router.get("/:id", getClient);
router.post("/", createClient);
router.put("/:id", updateClient);
router.delete("/:id", deleteClient);
router.post("/:id/complete-collect", completeAndCollect);
router.post("/:id/collect-maintenance", collectMaintenance);
router.post("/:id/pay-commission", payCommission);

export default router;
