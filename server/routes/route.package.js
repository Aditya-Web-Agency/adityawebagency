import express from "express";
import {
  listPackages,
  createPackage,
  updatePackage,
  deletePackage,
} from "../controllers/controller.package.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.get("/", listPackages);
router.post("/", requireDeveloper, createPackage);
router.put("/:id", requireDeveloper, updatePackage);
router.delete("/:id", requireDeveloper, deletePackage);

export default router;
