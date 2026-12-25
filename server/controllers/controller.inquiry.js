import Inquiry from "../models/model.inquiry.js";
import Client from "../models/model.client.js";
import Settings from "../models/model.settings.js";

export async function submitInquiry(req, res, next) {
  try {
    const b = req.body;
    if (!b.name || (!b.phone && !b.email)) {
      return res
        .status(400)
        .json({ error: "Please provide your name and at least a phone number or email." });
    }
    const inquiry = await Inquiry.create({
      name: String(b.name).trim(),
      businessName: String(b.businessName || "").trim(),
      phone: String(b.phone || "").trim(),
      email: String(b.email || "").trim(),
      city: String(b.city || "").trim(),
      serviceInterest: b.serviceInterest || "Website Development",
      packageInterest: b.packageInterest || "Starter Launch (₹6,500)",
      budget: String(b.budget || "").trim(),
      message: String(b.message || "").trim(),
      status: "New",
    });
    res.status(201).json({
      message: "Inquiry received! We'll contact you shortly.",
      inquiryId: String(inquiry._id),
    });
  } catch (err) {
    next(err);
  }
}

export async function listInquiries(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "All") {
      filter.status = req.query.status;
    }
    const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ inquiries });
  } catch (err) {
    next(err);
  }
}

export async function updateInquiry(req, res, next) {
  try {
    const b = req.body;
    const patch = {
      ...(b.status !== undefined && { status: b.status }),
      ...(b.notes !== undefined && { notes: b.notes }),
    };
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { $set: patch },
      { new: true }
    );
    if (!inquiry) return res.status(404).json({ error: "Inquiry not found." });
    res.json({ inquiry });
  } catch (err) {
    next(err);
  }
}

export async function deleteInquiry(req, res, next) {
  try {
    const removed = await Inquiry.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Inquiry not found." });
    res.json({ message: "Inquiry deleted." });
  } catch (err) {
    next(err);
  }
}

export async function convertInquiryToClient(req, res, next) {
  try {
    const inquiry = await Inquiry.findById(req.params.id).lean();
    if (!inquiry) return res.status(404).json({ error: "Inquiry not found." });

    const settings = (await Settings.findOne({ key: "agency_main" }).lean()) || {};
    const startingPrice = Number(req.body.projectAmount || settings.startingPrice || 6500);
    const monthlyFee = Number(
      req.body.monthlyFee !== undefined
        ? req.body.monthlyFee
        : settings.defaultMonthlyMaintenance || 199
    );

    const client = await Client.create({
      clientName: inquiry.name,
      businessName: inquiry.businessName || inquiry.name,
      phone: inquiry.phone || "",
      whatsapp: String(inquiry.phone || "").replace(/[^0-9]/g, ""),
      clientEmail: inquiry.email || "",
      city: inquiry.city || "Midnapore",
      projectTitle: `${inquiry.businessName || inquiry.name} — ${inquiry.serviceInterest}`,
      packageName: inquiry.packageInterest || "Starter Launch",
      servicesIncluded: [inquiry.serviceInterest || "Website Development"],
      projectStatus: "In Progress",
      startDate: new Date().toISOString().slice(0, 10),
      projectAmount: startingPrice,
      projectPaid: 0,
      projectPaymentStatus: "Pending",
      maintenanceActive: true,
      monthlyFee,
      billingDay: Math.min(new Date().getDate(), 28),
      nextDueDate: new Date().toISOString().slice(0, 10),
      notes: inquiry.message || "",
      commissionPartner: settings.defaultCommissionPartner || "Sales Partner",
      commissionRate: Number(settings.defaultCommissionRate ?? 15),
      commissionEnabled: false,
      commissionAmount: 0,
      commissionPaid: 0,
      commissionStatus: "None",
    });

    await Inquiry.findByIdAndUpdate(req.params.id, {
      $set: { status: "Won", convertedClientId: String(client._id) },
    });

    res.status(201).json({ client, message: "Lead converted to client successfully." });
  } catch (err) {
    next(err);
  }
}
