import express from "express";
import {
  listPackages,
  createPackage,
  updatePackage,
  deletePackage,
} from "../controllers/controller.package.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listPackages);
router.post("/", requireAuth, createPackage);
router.put("/:id", requireAuth, updatePackage);
router.delete("/:id", requireAuth, deletePackage);

export default router;
