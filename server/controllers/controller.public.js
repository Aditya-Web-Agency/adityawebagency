import Settings from "../models/model.settings.js";
import Project from "../models/model.project.js";
import Package from "../models/model.package.js";
import Addon from "../models/model.addon.js";
import Service from "../models/model.service.js";
import Testimonial from "../models/model.testimonial.js";
import Faq from "../models/model.faq.js";
import TrackingEvent from "../models/model.trackingEvent.js";
import { resolveCatalogueCode } from "./controller.inquiry.js";
import { getDbMode } from "../config/db.js";

export async function getBootstrap(_req, res, next) {
  try {
    const [settings, projects, packages, addons, services, testimonials, faqs] =
      await Promise.all([
        Settings.findOne({ key: "agency_main" }).lean(),
        Project.find().sort({ order: 1, createdAt: -1 }).lean(),
        Package.find({ active: true }).sort({ order: 1 }).lean(),
        Addon.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean(),
        Service.find({ active: true }).sort({ order: 1 }).lean(),
        Testimonial.find().sort({ order: 1, createdAt: -1 }).lean(),
        Faq.find({ active: true }).sort({ order: 1 }).lean(),
      ]);

    res.json({
      settings: settings || {},
      projects,
      packages,
      addons,
      services,
      testimonials,
      faqs,
      meta: { dbMode: getDbMode() },
    });
  } catch (err) {
    next(err);
  }
}

export async function getHealth(_req, res) {
  res.json({
    status: "ok",
    service: "Aditya Web Agency API",
    dbMode: getDbMode(),
    timestamp: new Date().toISOString(),
  });
}

export async function trackPublicEvent(req, res, next) {
  try {
    const b = req.body || {};
    const allowedEvents = ["package_link_visit", "wa_click", "inquiry_submit", "meeting_booked"];
    const eventType = allowedEvents.includes(b.eventType) ? b.eventType : "package_link_visit";
    const packageName = String(b.packageName || "").trim();
    const itemCode = resolveCatalogueCode(packageName, b.itemCode);
    const sessionKey = String(b.sessionKey || "").trim();

    if (eventType === "package_link_visit" && sessionKey && packageName) {
      const exists = await TrackingEvent.findOne({
        eventType: "package_link_visit",
        sessionKey,
        packageName,
      }).lean();
      if (exists) {
        return res.json({ tracked: true, duplicate: true });
      }
    }

    const ua = String(req.headers["user-agent"] || "");
    const deviceType = /mobile|android|iphone|ipad/i.test(ua) ? "Mobile" : "Desktop";

    const ev = await TrackingEvent.create({
      eventType,
      page: String(b.page || "/contact").trim(),
      packageName,
      itemCode,
      sourceChannel: String(b.sourceChannel || "Direct").trim(),
      fullUrl: String(b.fullUrl || "").slice(0, 500),
      referrer: String(b.referrer || "").slice(0, 300),
      deviceType,
      sessionKey,
    });

    res.status(201).json({ tracked: true, id: String(ev._id), itemCode });
  } catch (err) {
    next(err);
  }
}
