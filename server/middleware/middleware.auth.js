import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/model.user.js";

let fallbackJwtSecret = null;

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (!fallbackJwtSecret) {
    fallbackJwtSecret = crypto.randomBytes(48).toString("hex");
    console.warn(
      "[AUTH] JWT_SECRET not set in .env — using ephemeral dev secret. Set JWT_SECRET in server/.env for persistent sessions."
    );
  }
  return fallbackJwtSecret;
}

export function isDeveloperRole(role) {
  return role === "admin" || role === "developer";
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      return res.status(401).json({ error: "Authentication required. Please sign in." });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select("-passwordHash").lean();

    if (!user) {
      return res.status(401).json({ error: "Account not found. Please sign in again." });
    }
    if (user.active === false) {
      return res.status(403).json({
        error: "This account has been deactivated. Contact the developer/owner.",
      });
    }

    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || "",
      commissionRate: Number(user.commissionRate ?? 15),
      isDeveloper: isDeveloperRole(user.role),
    };
    return next();
  } catch {
    return res
      .status(401)
      .json({ error: "Session expired or invalid token. Please sign in again." });
  }
}

export function requireDeveloper(req, res, next) {
  return requireAuth(req, res, () => {
    if (!req.user?.isDeveloper) {
      return res.status(403).json({
        error: "Access restricted to Developer / Owner accounts.",
      });
    }
    return next();
  });
}
