import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import { connectDB, getDbMode } from "./config/db.js";
import { getHealth } from "./controllers/controller.public.js";
import { seedInitialData } from "./utils/seedData.js";
import { notFoundHandler, errorHandler } from "./middleware/middleware.error.js";

import authRoutes from "./routes/route.auth.js";
import publicRoutes from "./routes/route.public.js";
import projectRoutes from "./routes/route.project.js";
import packageRoutes from "./routes/route.package.js";
import addonRoutes from "./routes/route.addon.js";
import serviceRoutes from "./routes/route.service.js";
import testimonialRoutes from "./routes/route.testimonial.js";
import faqRoutes from "./routes/route.faq.js";
import settingsRoutes from "./routes/route.settings.js";
import techStackRoutes from "./routes/route.techStack.js";
import clientRoutes from "./routes/route.client.js";
import paymentRoutes from "./routes/route.payment.js";
import inquiryRoutes from "./routes/route.inquiry.js";
import analyticsRoutes from "./routes/route.analytics.js";
import teamRoutes from "./routes/route.team.js";
import salesRoutes from "./routes/route.sales.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

const allowedOrigins = Array.from(
  new Set([
    "https://adityawebagency.in",
    "https://www.adityawebagency.in",
    "https://adityawebagency.onrender.com",
    ...(process.env.CLIENT_URL || "http://localhost:5173")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  ])
);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/adityawebagency(-[a-z0-9-]+)?\.vercel\.app$/i.test(origin)
      ) {
        return callback(null, true);
      }
      if (process.env.NODE_ENV !== "production" && /^http:\/\/localhost:\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: "Too many login attempts. Please try again in 15 minutes." },
});

const inquiryLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 25,
  message: { error: "Too many inquiries submitted. Please try again shortly." },
});

// Health check aliases for Render & uptime cron jobs (before static/404 handlers)
app.get("/health", getHealth);
app.get("/healthz", getHealth);
app.get("/api/health", getHealth);

// API Routes
app.use("/api/public", publicRoutes);
app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/addons", addonRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/tech-stack", techStackRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/payments", paymentRoutes);
app.post("/api/inquiries", inquiryLimiter);
app.post("/api/public/inquiries", inquiryLimiter);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/sales", salesRoutes);

// Serve built client when running in production unified mode
const clientDist = path.resolve(__dirname, "../client/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (req, res) => {
    if (req.path.startsWith("/admin") || req.path.startsWith("/sales")) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }
    res.sendFile(path.join(clientDist, "index.html"));
  });
} else {
  app.get("/", (_req, res) => {
    res.json({
      status: "ok",
      service: "Aditya Web Agency API",
      website: "https://adityawebagency.in",
      health: "/api/public/health",
    });
  });
}

app.use("/api", notFoundHandler);
app.use(errorHandler);

async function start() {
  await connectDB();
  await seedInitialData();
  app.listen(PORT, () => {
    console.log(
      `[SERVER] Aditya Web Agency API listening on http://localhost:${PORT} (mode: ${getDbMode()})`
    );
  });
}

start().catch((err) => {
  console.error("[FATAL] Failed to start server:", err);
  process.exit(1);
});
