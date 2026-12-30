import express from "express";
import {
  listServices,
  createService,
  updateService,
  deleteService,
} from "../controllers/controller.service.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listServices);
router.post("/", requireDeveloper, createService);
router.put("/:id", requireDeveloper, updateService);
router.delete("/:id", requireDeveloper, deleteService);

export default router;
