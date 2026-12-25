import jwt from "jsonwebtoken";
import crypto from "crypto";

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

export function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      return res.status(401).json({ error: "Authentication required. Please sign in." });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: "Session expired or invalid token. Please sign in again." });
  }
}
