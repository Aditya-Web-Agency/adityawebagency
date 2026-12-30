import express from "express";
import {
  listAddons,
  createAddon,
  updateAddon,
  deleteAddon,
} from "../controllers/controller.addon.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listAddons);
router.post("/", requireDeveloper, createAddon);
router.put("/:id", requireDeveloper, updateAddon);
router.delete("/:id", requireDeveloper, deleteAddon);

export default router;
