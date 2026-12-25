import Service from "../models/model.service.js";

function toLines(val) {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  return String(val || "")
    .split("\n")
    .map((v) => v.trim())
    .filter(Boolean);
}

function toSlug(val = "") {
  return String(val).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function listServices(req, res, next) {
  try {
    const filter = req.query.all === "true" ? {} : { active: true };
    const services = await Service.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ services });
  } catch (err) {
    next(err);
  }
}

export async function createService(req, res, next) {
  try {
    const b = req.body;
    if (!b.title) return res.status(400).json({ error: "Service title is required." });
    const count = await Service.countDocuments();
    const service = await Service.create({
      slug: b.slug ? toSlug(b.slug) : toSlug(b.title),
      number: b.number || String(count + 1).padStart(2, "0"),
      title: String(b.title).trim(),
      subtitle: b.subtitle || "",
      description: b.description || "",
      startingPrice: b.startingPrice || "From ₹6,500",
      billingType: b.billingType || "Package + ₹199/mo",
      deliverables: toLines(b.deliverables),
      idealFor: b.idealFor || "",
      icon: b.icon || "Globe",
      accentColor: b.accentColor || "#f59e0b",
      order: b.order !== undefined ? Number(b.order) : count + 1,
      active: b.active !== undefined ? Boolean(b.active) : true,
    });
    res.status(201).json({ service });
  } catch (err) {
    next(err);
  }
}

export async function updateService(req, res, next) {
  try {
    const b = req.body;
    const patch = {
      ...(b.slug !== undefined && { slug: toSlug(b.slug) }),
      ...(b.number !== undefined && { number: b.number }),
      ...(b.title !== undefined && { title: String(b.title).trim() }),
      ...(b.subtitle !== undefined && { subtitle: b.subtitle }),
      ...(b.description !== undefined && { description: b.description }),
      ...(b.startingPrice !== undefined && { startingPrice: b.startingPrice }),
      ...(b.billingType !== undefined && { billingType: b.billingType }),
      ...(b.deliverables !== undefined && { deliverables: toLines(b.deliverables) }),
      ...(b.idealFor !== undefined && { idealFor: b.idealFor }),
      ...(b.icon !== undefined && { icon: b.icon }),
      ...(b.accentColor !== undefined && { accentColor: b.accentColor }),
      ...(b.order !== undefined && { order: Number(b.order) }),
      ...(b.active !== undefined && { active: Boolean(b.active) }),
    };
    const service = await Service.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });
    if (!service) return res.status(404).json({ error: "Service not found." });
    res.json({ service });
  } catch (err) {
    next(err);
  }
}

export async function deleteService(req, res, next) {
  try {
    const removed = await Service.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Service not found." });
    res.json({ message: "Service deleted." });
  } catch (err) {
    next(err);
  }
}
