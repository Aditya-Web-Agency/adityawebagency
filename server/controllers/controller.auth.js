import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/model.user.js";
import { getJwtSecret, isDeveloperRole } from "../middleware/middleware.auth.js";

function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    isDeveloper: isDeveloperRole(user.role),
    phone: user.phone || "",
    commissionRate: Number(user.commissionRate ?? 15),
    active: user.active !== false,
  };
}

export async function login(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email }).lean();
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    if (user.active === false) {
      return res.status(403).json({
        error: "This account is currently paused. Contact the developer to re-enable access.",
      });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: String(user._id), email: user.email, name: user.name, role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash").lean();
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res
        .status(400)
        .json({ error: "Current password and a new password (min 6 chars) are required." });
    }
    const user = await User.findById(req.user.id).lean();
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    const valid = await bcrypt.compare(String(currentPassword), user.passwordHash);
    if (!valid) {
      return res.status(400).json({ error: "Current password is incorrect." });
    }
    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await User.findByIdAndUpdate(req.user.id, { $set: { passwordHash } });
    return res.json({ message: "Password updated successfully." });
  } catch (err) {
    return next(err);
  }
}
