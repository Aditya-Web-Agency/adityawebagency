import express from "express";
import {
  listServices,
  createService,
  updateService,
  deleteService,
} from "../controllers/controller.service.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listServices);
router.post("/", requireAuth, createService);
router.put("/:id", requireAuth, updateService);
router.delete("/:id", requireAuth, deleteService);

export default router;
