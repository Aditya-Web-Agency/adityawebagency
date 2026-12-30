import express from "express";
import {
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  uploadProjectImage,
} from "../controllers/controller.project.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";
import { uploadImage } from "../utils/upload.js";

const router = express.Router();

router.get("/", listProjects);
router.get("/:id", getProject);
router.post("/upload", requireDeveloper, uploadImage.single("image"), uploadProjectImage);
router.post("/", requireDeveloper, createProject);
router.put("/:id", requireDeveloper, updateProject);
router.delete("/:id", requireDeveloper, deleteProject);

export default router;
