import Project from "../models/model.project.js";
import { persistUploadedImage } from "../utils/upload.js";

function toSlug(str = "") {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeArray(val) {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  if (typeof val === "string") {
    return val
      .split(/[\n,]+/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

export async function listProjects(req, res, next) {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }
    if (req.query.featured === "true") {
      filter.featured = true;
    }
    const items = await Project.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    res.json({ projects: items });
  } catch (err) {
    next(err);
  }
}

export async function getProject(req, res, next) {
  try {
    const item = await Project.findById(req.params.id).lean();
    if (!item) return res.status(404).json({ error: "Project not found." });
    res.json({ project: item });
  } catch (err) {
    next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const body = req.body;
    if (!body.title) return res.status(400).json({ error: "Project title is required." });

    const count = await Project.countDocuments();
    const project = await Project.create({
      title: String(body.title).trim(),
      slug: body.slug ? toSlug(body.slug) : toSlug(body.title),
      clientType: body.clientType || "",
      category: body.category || "Business Website",
      featured: Boolean(body.featured),
      shortPitch: body.shortPitch || "",
      workDone: Array.isArray(body.workDone)
        ? body.workDone.map((v) => String(v).trim()).filter(Boolean)
        : String(body.workDone || "")
            .split("\n")
            .map((v) => v.trim())
            .filter(Boolean),
      frameworks: normalizeArray(body.frameworks),
      deliveryTime: body.deliveryTime || "7 Days",
      budgetRange: body.budgetRange || "₹6,500+",
      clientResponse: body.clientResponse || "",
      imagePath: body.imagePath || "",
      liveLink: body.liveLink || "",
      accentColor: body.accentColor || "#f59e0b",
      order: body.order !== undefined ? Number(body.order) : count + 1,
    });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const body = req.body;
    const patch = {
      ...(body.title !== undefined && { title: String(body.title).trim() }),
      ...(body.slug !== undefined && { slug: toSlug(body.slug) }),
      ...(body.clientType !== undefined && { clientType: body.clientType }),
      ...(body.category !== undefined && { category: body.category }),
      ...(body.featured !== undefined && { featured: Boolean(body.featured) }),
      ...(body.shortPitch !== undefined && { shortPitch: body.shortPitch }),
      ...(body.workDone !== undefined && {
        workDone: Array.isArray(body.workDone)
          ? body.workDone.map((v) => String(v).trim()).filter(Boolean)
          : String(body.workDone || "")
              .split("\n")
              .map((v) => v.trim())
              .filter(Boolean),
      }),
      ...(body.frameworks !== undefined && { frameworks: normalizeArray(body.frameworks) }),
      ...(body.deliveryTime !== undefined && { deliveryTime: body.deliveryTime }),
      ...(body.budgetRange !== undefined && { budgetRange: body.budgetRange }),
      ...(body.clientResponse !== undefined && { clientResponse: body.clientResponse }),
      ...(body.imagePath !== undefined && { imagePath: body.imagePath }),
      ...(body.liveLink !== undefined && { liveLink: body.liveLink }),
      ...(body.accentColor !== undefined && { accentColor: body.accentColor }),
      ...(body.order !== undefined && { order: Number(body.order) }),
    };

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: patch },
      { new: true }
    );
    if (!project) return res.status(404).json({ error: "Project not found." });
    res.json({ project });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const removed = await Project.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Project not found." });
    res.json({ message: "Project deleted.", project: removed });
  } catch (err) {
    next(err);
  }
}

export async function uploadProjectImage(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: "Please attach an image file." });
    const url = await persistUploadedImage(req.file);
    res.json({ url });
  } catch (err) {
    next(err);
  }
}
