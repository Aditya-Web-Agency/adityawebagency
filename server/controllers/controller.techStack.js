import TechStack from "../models/model.techStack.js";

export async function listTechStack(_req, res, next) {
  try {
    const items = await TechStack.find().sort({ category: 1, name: 1 }).lean();
    res.json({ techStack: items });
  } catch (err) {
    next(err);
  }
}

export async function createTechStack(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ error: "Tech tag name is required." });

    const existing = await TechStack.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    }).lean();

    if (existing) {
      return res.json({ tech: existing, alreadyExists: true });
    }

    const tech = await TechStack.create({
      name,
      category: req.body.category || "Tools",
      color: req.body.color || "#f59e0b",
      isPermanent: true,
    });
    res.status(201).json({ tech });
  } catch (err) {
    next(err);
  }
}

export async function deleteTechStack(req, res, next) {
  try {
    const removed = await TechStack.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Tech tag not found." });
    res.json({ message: "Tech tag deleted." });
  } catch (err) {
    next(err);
  }
}
