import Addon from "../models/model.addon.js";

function toSlug(val = "") {
  return String(val)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function listAddons(req, res, next) {
  try {
    const filter = req.query.all === "true" ? {} : { active: true };
    const addons = await Addon.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ addons });
  } catch (err) {
    next(err);
  }
}

export async function createAddon(req, res, next) {
  try {
    const b = req.body;
    if (!b.label) return res.status(400).json({ error: "Add-on label is required." });

    const count = await Addon.countDocuments();
    const baseSlug = b.slug ? toSlug(b.slug) : toSlug(b.label) || `addon-${Date.now()}`;
    let slug = baseSlug;
    let suffix = 2;
    while (await Addon.findOne({ slug }).lean()) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const addon = await Addon.create({
      slug,
      label: String(b.label).trim(),
      kind: b.kind === "monthly" ? "monthly" : "once",
      price: Math.max(0, Number(b.price ?? 0)),
      note: String(b.note || "").trim(),
      icon: b.icon || "Sparkles",
      accent: b.accent || (b.kind === "monthly" ? "#10b981" : "#38bdf8"),
      order: b.order !== undefined ? Number(b.order) : count + 1,
      active: b.active !== undefined ? Boolean(b.active) : true,
    });
    res.status(201).json({ addon });
  } catch (err) {
    next(err);
  }
}

export async function updateAddon(req, res, next) {
  try {
    const b = req.body;
    const patch = {
      ...(b.slug !== undefined && { slug: toSlug(b.slug) }),
      ...(b.label !== undefined && { label: String(b.label).trim() }),
      ...(b.kind !== undefined && { kind: b.kind === "monthly" ? "monthly" : "once" }),
      ...(b.price !== undefined && { price: Math.max(0, Number(b.price)) }),
      ...(b.note !== undefined && { note: String(b.note).trim() }),
      ...(b.icon !== undefined && { icon: b.icon }),
      ...(b.accent !== undefined && { accent: b.accent }),
      ...(b.order !== undefined && { order: Number(b.order) }),
      ...(b.active !== undefined && { active: Boolean(b.active) }),
    };
    const addon = await Addon.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });
    if (!addon) return res.status(404).json({ error: "Add-on not found." });
    res.json({ addon });
  } catch (err) {
    next(err);
  }
}

export async function deleteAddon(req, res, next) {
  try {
    const removed = await Addon.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Add-on not found." });
    res.json({ message: "Add-on deleted." });
  } catch (err) {
    next(err);
  }
}
