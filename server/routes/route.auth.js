import express from "express";
import { login, getMe, changePassword } from "../controllers/controller.auth.js";
import { requireAuth } from "../middleware/middleware.auth.js";

const router = express.Router();

router.post("/login", login);
router.get("/me", requireAuth, getMe);
router.post("/change-password", requireAuth, changePassword);

export default router;
