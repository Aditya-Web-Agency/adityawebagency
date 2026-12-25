import Package from "../models/model.package.js";

function toLines(val) {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  return String(val || "")
    .split("\n")
    .map((v) => v.trim())
    .filter(Boolean);
}

export async function listPackages(req, res, next) {
  try {
    const filter = req.query.all === "true" ? {} : { active: true };
    const packages = await Package.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ packages });
  } catch (err) {
    next(err);
  }
}

export async function createPackage(req, res, next) {
  try {
    const b = req.body;
    if (!b.name) return res.status(400).json({ error: "Package name is required." });
    const count = await Package.countDocuments();
    const pkg = await Package.create({
      name: String(b.name).trim(),
      tierLabel: b.tierLabel || "Standard",
      startingPrice: Number(b.startingPrice ?? 6500),
      priceSuffix: b.priceSuffix || "",
      monthlyMaintenance: Number(b.monthlyMaintenance ?? 199),
      deliveryEstimate: b.deliveryEstimate || "7 Days",
      idealFor: b.idealFor || "",
      description: b.description || "",
      features: toLines(b.features),
      notIncluded: toLines(b.notIncluded),
      accentColor: b.accentColor || "#f59e0b",
      popular: Boolean(b.popular),
      active: b.active !== undefined ? Boolean(b.active) : true,
      order: b.order !== undefined ? Number(b.order) : count + 1,
    });
    res.status(201).json({ package: pkg });
  } catch (err) {
    next(err);
  }
}

export async function updatePackage(req, res, next) {
  try {
    const b = req.body;
    const patch = {
      ...(b.name !== undefined && { name: String(b.name).trim() }),
      ...(b.tierLabel !== undefined && { tierLabel: b.tierLabel }),
      ...(b.startingPrice !== undefined && { startingPrice: Number(b.startingPrice) }),
      ...(b.priceSuffix !== undefined && { priceSuffix: b.priceSuffix }),
      ...(b.monthlyMaintenance !== undefined && {
        monthlyMaintenance: Number(b.monthlyMaintenance),
      }),
      ...(b.deliveryEstimate !== undefined && { deliveryEstimate: b.deliveryEstimate }),
      ...(b.idealFor !== undefined && { idealFor: b.idealFor }),
      ...(b.description !== undefined && { description: b.description }),
      ...(b.features !== undefined && { features: toLines(b.features) }),
      ...(b.notIncluded !== undefined && { notIncluded: toLines(b.notIncluded) }),
      ...(b.accentColor !== undefined && { accentColor: b.accentColor }),
      ...(b.popular !== undefined && { popular: Boolean(b.popular) }),
      ...(b.active !== undefined && { active: Boolean(b.active) }),
      ...(b.order !== undefined && { order: Number(b.order) }),
    };
    const pkg = await Package.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });
    if (!pkg) return res.status(404).json({ error: "Package not found." });
    res.json({ package: pkg });
  } catch (err) {
    next(err);
  }
}

export async function deletePackage(req, res, next) {
  try {
    const removed = await Package.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Package not found." });
    res.json({ message: "Package deleted." });
  } catch (err) {
    next(err);
  }
}
