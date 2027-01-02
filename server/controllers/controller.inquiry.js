import bcrypt from "bcryptjs";
import Inquiry from "../models/model.inquiry.js";
import Client from "../models/model.client.js";
import Settings from "../models/model.settings.js";
import User from "../models/model.user.js";
import TrackingEvent from "../models/model.trackingEvent.js";

const VALID_TYPES = ["project", "meeting", "sales_agent"];

const ITEM_CODE_MAP = [
  { match: "complete suite", code: "AWA-04", name: "Complete Suite + On-Site SEO" },
  { match: "payment gateway", code: "AWA-03", name: "Server + Payment Gateway" },
  { match: "server system", code: "AWA-02", name: "Frontend + Server System" },
  { match: "frontend", code: "AWA-01", name: "Frontend Website" },
];

export function resolveCatalogueCode(pkgName = "", explicitCode = "") {
  if (explicitCode && String(explicitCode).trim()) return String(explicitCode).trim().toUpperCase();
  const clean = String(pkgName || "").toLowerCase().replace(/\+/g, " ").replace(/\s+/g, " ").trim();
  const found = ITEM_CODE_MAP.find((i) => clean.includes(i.match));
  return found ? found.code : "";
}

export async function submitInquiry(req, res, next) {
  try {
    const b = req.body;
    const inquiryType = VALID_TYPES.includes(b.inquiryType) ? b.inquiryType : "project";

    if (!b.name || (!b.phone && !b.email)) {
      return res
        .status(400)
        .json({ error: "Please provide your name and at least a phone number or email." });
    }

    if (inquiryType === "meeting") {
      if (!b.meetingDate || !b.meetingTime) {
        return res
          .status(400)
          .json({ error: "Please select your preferred date and time slot for the meeting." });
      }
      const inquiry = await Inquiry.create({
        inquiryType: "meeting",
        name: String(b.name).trim(),
        businessName: String(b.businessName || "").trim(),
        phone: String(b.phone || "").trim(),
        email: String(b.email || "").trim(),
        city: String(b.city || "").trim(),
        meetingMode: String(b.meetingMode || "Face-to-Face Online Meeting (Google Meet)").trim(),
        meetingDate: String(b.meetingDate).trim(),
        meetingTime: String(b.meetingTime).trim(),
        serviceInterest: b.serviceInterest || "Call / Online Meeting",
        packageInterest: String(b.packageInterest || "Consultation").trim(),
        budget: String(b.budget || "").trim(),
        message: String(b.message || "").trim(),
        sourceChannel: String(b.sourceChannel || "").trim(),
        sourceUrl: String(b.sourceUrl || "").trim(),
        catalogueItemCode: resolveCatalogueCode(b.packageInterest, b.catalogueItemCode),
        status: "Scheduled",
      });
      await TrackingEvent.create({
        eventType: "meeting_booked",
        page: "/contact",
        packageName: inquiry.packageInterest,
        itemCode: inquiry.catalogueItemCode,
        sourceChannel: inquiry.sourceChannel || "Direct",
        fullUrl: inquiry.sourceUrl,
      }).catch(() => {});
      return res.status(201).json({
        message: `Meeting scheduled for ${inquiry.meetingDate} at ${inquiry.meetingTime}! We will confirm via WhatsApp/Email shortly.`,
        inquiryId: String(inquiry._id),
      });
    }

    if (inquiryType === "sales_agent") {
      if (!b.phone || !b.email) {
        return res.status(400).json({
          error: "Please enter both your WhatsApp/phone number and email ID to apply as a Sales Agent.",
        });
      }
      const inquiry = await Inquiry.create({
        inquiryType: "sales_agent",
        name: String(b.name).trim(),
        businessName: String(b.businessName || "").trim(),
        phone: String(b.phone).trim(),
        email: String(b.email).trim().toLowerCase(),
        city: String(b.city || "").trim(),
        experience: String(b.experience || "Outreach / Sales").trim(),
        upiId: String(b.upiId || "").trim(),
        proposedCommissionRate: 10,
        serviceInterest: "Sales Partner Application (10% Commission)",
        packageInterest: "Starting 10% Commission",
        message: String(b.message || "").trim(),
        status: "New",
      });
      return res.status(201).json({
        message:
          "Sales Agent application submitted to the Admin Panel for verification! You'll start at 10% commission after review.",
        inquiryId: String(inquiry._id),
      });
    }

    const itemCode = resolveCatalogueCode(b.packageInterest, b.catalogueItemCode);
    const inquiry = await Inquiry.create({
      inquiryType: "project",
      name: String(b.name).trim(),
      businessName: String(b.businessName || "").trim(),
      phone: String(b.phone || "").trim(),
      email: String(b.email || "").trim(),
      city: String(b.city || "").trim(),
      serviceInterest: b.serviceInterest || "Website Development",
      packageInterest: b.packageInterest || "Starter Launch (₹6,500)",
      budget: String(b.budget || "").trim(),
      message: String(b.message || "").trim(),
      sourceChannel: String(b.sourceChannel || "").trim(),
      sourceUrl: String(b.sourceUrl || "").trim(),
      catalogueItemCode: itemCode,
      status: "New",
    });
    await TrackingEvent.create({
      eventType: "inquiry_submit",
      page: "/contact",
      packageName: inquiry.packageInterest,
      itemCode,
      sourceChannel: inquiry.sourceChannel || "Direct",
      fullUrl: inquiry.sourceUrl,
    }).catch(() => {});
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
    if (req.query.type && VALID_TYPES.includes(req.query.type)) {
      filter.inquiryType = req.query.type;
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
      ...(b.meetingMode !== undefined && { meetingMode: b.meetingMode }),
      ...(b.meetingDate !== undefined && { meetingDate: b.meetingDate }),
      ...(b.meetingTime !== undefined && { meetingTime: b.meetingTime }),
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

export async function approveSalesApplication(req, res, next) {
  try {
    const inquiry = await Inquiry.findById(req.params.id).lean();
    if (!inquiry) return res.status(404).json({ error: "Application not found." });

    const name = String(req.body.name || inquiry.name || "").trim();
    const email = String(req.body.email || inquiry.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || inquiry.phone || "").trim();
    const password = String(req.body.password || "");
    const commissionRate = Number(
      req.body.commissionRate !== undefined
        ? req.body.commissionRate
        : inquiry.proposedCommissionRate || 10
    );

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email ID, and login password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    if (Number.isNaN(commissionRate) || commissionRate < 0 || commissionRate > 100) {
      return res.status(400).json({ error: "Commission rate must be between 0% and 100%." });
    }

    const exists = await User.findOne({ email }).lean();
    if (exists) {
      return res.status(409).json({ error: "A user with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const notesParts = [
      "Verified via Contact Sales Agent Application.",
      `Commission ${commissionRate}% on deal locked — paid after project delivery & 1st client payment received.`,
      inquiry.upiId ? `UPI: ${inquiry.upiId}` : "",
      inquiry.city ? `City: ${inquiry.city}` : "",
      inquiry.experience ? `Experience: ${inquiry.experience}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    const member = await User.create({
      name,
      email,
      passwordHash,
      role: "sales",
      phone,
      commissionRate,
      active: true,
      notes: notesParts,
    });

    const updatedInquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: "Verified",
          approvedSalesUserId: String(member._id),
        },
      },
      { new: true }
    ).lean();

    res.status(201).json({
      message: `Sales Agent verified & portal login created for ${member.name} at ${member.commissionRate}% commission.`,
      inquiry: updatedInquiry,
      member: {
        _id: String(member._id),
        id: String(member._id),
        name: member.name,
        email: member.email,
        role: member.role,
        phone: member.phone,
        commissionRate: member.commissionRate,
      },
    });
  } catch (err) {
    next(err);
  }
}
