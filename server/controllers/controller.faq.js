import Faq from "../models/model.faq.js";

export async function listFaqs(req, res, next) {
  try {
    const filter = req.query.all === "true" ? {} : { active: true };
    const faqs = await Faq.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ faqs });
  } catch (err) {
    next(err);
  }
}

export async function createFaq(req, res, next) {
  try {
    const b = req.body;
    if (!b.question || !b.answer) {
      return res.status(400).json({ error: "Question and answer are required." });
    }
    const count = await Faq.countDocuments();
    const faq = await Faq.create({
      question: String(b.question).trim(),
      answer: String(b.answer).trim(),
      category: b.category || "General",
      order: b.order !== undefined ? Number(b.order) : count + 1,
      active: b.active !== undefined ? Boolean(b.active) : true,
    });
    res.status(201).json({ faq });
  } catch (err) {
    next(err);
  }
}

export async function updateFaq(req, res, next) {
  try {
    const b = req.body;
    const patch = {
      ...(b.question !== undefined && { question: String(b.question).trim() }),
      ...(b.answer !== undefined && { answer: String(b.answer).trim() }),
      ...(b.category !== undefined && { category: b.category }),
      ...(b.order !== undefined && { order: Number(b.order) }),
      ...(b.active !== undefined && { active: Boolean(b.active) }),
    };
    const faq = await Faq.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });
    if (!faq) return res.status(404).json({ error: "FAQ not found." });
    res.json({ faq });
  } catch (err) {
    next(err);
  }
}

export async function deleteFaq(req, res, next) {
  try {
    const removed = await Faq.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "FAQ not found." });
    res.json({ message: "FAQ deleted." });
  } catch (err) {
    next(err);
  }
}
