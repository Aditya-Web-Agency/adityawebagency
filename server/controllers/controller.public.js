import Settings from "../models/model.settings.js";
import Project from "../models/model.project.js";
import Package from "../models/model.package.js";
import Addon from "../models/model.addon.js";
import Service from "../models/model.service.js";
import Testimonial from "../models/model.testimonial.js";
import Faq from "../models/model.faq.js";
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
