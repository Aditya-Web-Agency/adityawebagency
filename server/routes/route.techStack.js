import express from "express";
import {
  listTechStack,
  createTechStack,
  deleteTechStack,
} from "../controllers/controller.techStack.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.use(requireDeveloper);
router.get("/", listTechStack);
router.post("/", createTechStack);
router.delete("/:id", deleteTechStack);

export default router;
