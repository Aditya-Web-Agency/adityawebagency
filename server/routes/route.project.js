import express from "express";
import {
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  uploadProjectImage,
} from "../controllers/controller.project.js";
import { requireAuth } from "../middleware/middleware.auth.js";
import { uploadImage } from "../utils/upload.js";

const router = express.Router();

router.get("/", listProjects);
router.get("/:id", getProject);
router.post("/upload", requireAuth, uploadImage.single("image"), uploadProjectImage);
router.post("/", requireAuth, createProject);
router.put("/:id", requireAuth, updateProject);
router.delete("/:id", requireAuth, deleteProject);

export default router;
