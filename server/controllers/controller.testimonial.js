import Testimonial from "../models/model.testimonial.js";

export async function listTestimonials(_req, res, next) {
  try {
    const testimonials = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
}

export async function createTestimonial(req, res, next) {
  try {
    const b = req.body;
    if (!b.name) return res.status(400).json({ error: "Reviewer name is required." });
    const count = await Testimonial.countDocuments();
    const testimonial = await Testimonial.create({
      name: String(b.name).trim(),
      business: b.business || "",
      stars: Math.min(5, Math.max(1, Number(b.stars || 5))),
      review: b.review || "",
      featured: b.featured !== undefined ? Boolean(b.featured) : true,
      source: b.source || "Google Review",
      order: b.order !== undefined ? Number(b.order) : count + 1,
    });
    res.status(201).json({ testimonial });
  } catch (err) {
    next(err);
  }
}

export async function updateTestimonial(req, res, next) {
  try {
    const b = req.body;
    const patch = {
      ...(b.name !== undefined && { name: String(b.name).trim() }),
      ...(b.business !== undefined && { business: b.business }),
      ...(b.stars !== undefined && { stars: Math.min(5, Math.max(1, Number(b.stars))) }),
      ...(b.review !== undefined && { review: b.review }),
      ...(b.featured !== undefined && { featured: Boolean(b.featured) }),
      ...(b.source !== undefined && { source: b.source }),
      ...(b.order !== undefined && { order: Number(b.order) }),
    };
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id,
      { $set: patch },
      { new: true }
    );
    if (!testimonial) return res.status(404).json({ error: "Testimonial not found." });
    res.json({ testimonial });
  } catch (err) {
    next(err);
  }
}

export async function deleteTestimonial(req, res, next) {
  try {
    const removed = await Testimonial.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Testimonial not found." });
    res.json({ message: "Testimonial deleted." });
  } catch (err) {
    next(err);
  }
}
