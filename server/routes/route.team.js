import express from "express";
import {
  listTeamMembers,
  createSalesMember,
  updateTeamMember,
  deleteTeamMember,
} from "../controllers/controller.team.js";
import { requireDeveloper } from "../middleware/middleware.auth.js";

const router = express.Router();

router.use(requireDeveloper);
router.get("/", listTeamMembers);
router.post("/sales", createSalesMember);
router.put("/:id", updateTeamMember);
router.delete("/:id", deleteTeamMember);

export default router;
