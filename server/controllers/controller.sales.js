import SalesLead from "../models/model.salesLead.js";
import Client from "../models/model.client.js";
import Payment from "../models/model.payment.js";
import TechStack from "../models/model.techStack.js";

function calcCommission(amount, rate) {
  const a = Math.max(0, Number(amount || 0));
  const r = Math.min(100, Math.max(0, Number(rate || 0)));
  return Math.round((a * r) / 100);
}

function addOneMonth(baseDateStr) {
  const base = baseDateStr ? new Date(`${baseDateStr}T00:00:00`) : new Date();
  const safe = Number.isNaN(base.getTime()) ? new Date() : base;
  const targetYear = safe.getMonth() === 11 ? safe.getFullYear() + 1 : safe.getFullYear();
  const targetMonth = (safe.getMonth() + 1) % 12;
  const day = Math.min(safe.getDate(), 28);
  const pad = (n) => String(n).padStart(2, "0");
  return `${targetYear}-${pad(targetMonth + 1)}-${pad(day)}`;
}

function buildRequirementsSummary(lead) {
  const parts = [];
  if (lead.businessCategory) parts.push(`Industry: ${lead.businessCategory}`);
  if (Array.isArray(lead.selectedModules) && lead.selectedModules.length > 0) {
    parts.push(`Modules: ${lead.selectedModules.join(", ")}`);
  }
  if (lead.requirements) parts.push(`Requirements:\n${lead.requirements}`);
  if (lead.referenceLinks) parts.push(`References: ${lead.referenceLinks}`);
  if (lead.assetsReady) parts.push(`Client Assets: ${lead.assetsReady}`);
  if (lead.expectedTimeline) parts.push(`Expected Timeline: ${lead.expectedTimeline}`);
  if (lead.callNotes) parts.push(`Sales Notes: ${lead.callNotes}`);
  return parts.join("\n");
}

function sanitizeClientProgress(c) {
  if (!c) return null;
  return {
    _id: String(c._id),
    projectStatus: c.projectStatus || "Lead",
    handoffStatus: c.handoffStatus || "Pending Acceptance",
    projectAmount: Number(c.projectAmount || 0),
    projectPaid: Number(c.projectPaid || 0),
    projectPaymentStatus: c.projectPaymentStatus || "Pending",
    monthlyFee: Number(c.monthlyFee || 0),
    maintenanceActive: Boolean(c.maintenanceActive),
    gbpIncluded: Boolean(c.gbpIncluded),
    commissionAmount: Number(c.commissionAmount || 0),
    commissionPaid: Number(c.commissionPaid || 0),
    commissionStatus: c.commissionStatus || "Pending",
    liveUrl: c.liveUrl || "",
    deliveryDate: c.deliveryDate || "",
  };
}

function scopeFilter(req) {
  if (req.user.isDeveloper) {
    return req.query.salesUserId ? { salesUserId: String(req.query.salesUserId) } : {};
  }
  return { salesUserId: req.user.id };
}

export async function getSalesOverview(req, res, next) {
  try {
    const filter = scopeFilter(req);
    const clientFilter = req.user.isDeveloper
      ? req.query.salesUserId
        ? { salesUserId: String(req.query.salesUserId) }
        : { salesUserId: { $ne: "" } }
      : { salesUserId: req.user.id };

    const [leads, handedClients] = await Promise.all([
      SalesLead.find(filter).sort({ updatedAt: -1, createdAt: -1 }).lean(),
      Client.find(clientFilter)
        .select(
          "_id clientName businessName phone city projectTitle packageName projectStatus handoffStatus projectAmount projectPaid projectPaymentStatus monthlyFee maintenanceActive gbpIncluded commissionRate commissionAmount commissionPaid commissionStatus liveUrl deliveryDate salesUserId salesUserName salesLeadId requirementsSummary targetDeadline assetsStatus createdAt"
        )
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const today = new Date().toISOString().slice(0, 10);

    const activeLeads = leads.filter(
      (l) => l.status !== "Passed to Developer" && l.status !== "Lost"
    );
    const dueFollowUps = activeLeads
      .filter((l) => l.followUpDate && l.followUpDate <= today)
      .sort((a, b) => (a.followUpDate || "").localeCompare(b.followUpDate || ""));

    const totalRevenueClosed = handedClients.reduce(
      (s, c) => s + Number(c.projectAmount || 0),
      0
    );
    const totalCollectedByAgency = handedClients.reduce(
      (s, c) => s + Number(c.projectPaid || 0),
      0
    );
    const commissionEarned = handedClients.reduce(
      (s, c) => s + Number(c.commissionAmount || 0),
      0
    );
    const commissionPaid = handedClients.reduce(
      (s, c) => s + Number(c.commissionPaid || 0),
      0
    );

    const statusCounts = leads.reduce((acc, l) => {
      acc[l.status] = (acc[l.status] || 0) + 1;
      return acc;
    }, {});

    res.json({
      kpis: {
        totalLeads: leads.length,
        activeLeads: activeLeads.length,
        interestedLeads: leads.filter((l) =>
          ["Interested", "Demo Scheduled", "Proposal Sent"].includes(l.status)
        ).length,
        followUpsDueCount: dueFollowUps.length,
        passedDealsCount: handedClients.length,
        deliveredCount: handedClients.filter((c) => c.projectStatus === "Delivered").length,
        totalRevenueClosed,
        totalCollectedByAgency,
        commissionRate: req.user.commissionRate,
        commissionEarned,
        commissionPaid,
        commissionPending: Math.max(0, commissionEarned - commissionPaid),
      },
      statusCounts,
      dueFollowUps: dueFollowUps.slice(0, 10),
      recentDeals: handedClients.slice(0, 8),
    });
  } catch (err) {
    next(err);
  }
}

export async function listSalesLeads(req, res, next) {
  try {
    const filter = scopeFilter(req);
    if (req.query.status && req.query.status !== "All") {
      filter.status = req.query.status;
    }
    let leads = await SalesLead.find(filter)
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    if (req.query.q) {
      const q = String(req.query.q).trim().toLowerCase();
      leads = leads.filter(
        (l) =>
          l.clientName.toLowerCase().includes(q) ||
          (l.businessName || "").toLowerCase().includes(q) ||
          (l.phone || "").toLowerCase().includes(q) ||
          (l.city || "").toLowerCase().includes(q) ||
          (l.businessCategory || "").toLowerCase().includes(q)
      );
    }

    res.json({ leads });
  } catch (err) {
    next(err);
  }
}

export async function createSalesLead(req, res, next) {
  try {
    const b = req.body;
    if (!b.clientName || !b.phone) {
      return res.status(400).json({ error: "Client name and phone number are required." });
    }

    const dealAmount = Math.max(0, Number(b.dealAmount ?? 6500));
    const advanceAmount = Math.max(0, Number(b.advanceAmount ?? 0));
    const rate = req.user.isDeveloper
      ? Math.min(100, Math.max(0, Number(b.commissionRate ?? 15)))
      : Number(req.user.commissionRate ?? 15);
    const commissionAmount = calcCommission(dealAmount, rate);

    const status = b.status || "New Lead";
    const callCount =
      Number(b.callCount ?? (status === "New Lead" ? 0 : 1));

    const created = await SalesLead.create({
      salesUserId: req.user.isDeveloper && b.salesUserId ? String(b.salesUserId) : req.user.id,
      salesUserName: req.user.isDeveloper && b.salesUserName ? b.salesUserName : req.user.name,
      salesEmail: req.user.email,
      clientName: String(b.clientName).trim(),
      businessName: String(b.businessName || b.clientName).trim(),
      phone: String(b.phone).trim(),
      whatsapp: String(b.whatsapp || b.phone).replace(/[^0-9]/g, ""),
      email: String(b.email || "").trim(),
      city: String(b.city || "Midnapore").trim(),
      businessCategory: String(b.businessCategory || "Cafe / Restaurant").trim(),
      packageName: String(b.packageName || "Frontend Website").trim(),
      selectedModules: Array.isArray(b.selectedModules) ? b.selectedModules : [],
      requirements: String(b.requirements || "").trim(),
      referenceLinks: String(b.referenceLinks || "").trim(),
      assetsReady: String(b.assetsReady || "To be collected").trim(),
      expectedTimeline: String(b.expectedTimeline || "7–10 Days").trim(),
      dealAmount,
      advanceAmount,
      monthlyFee: Math.max(0, Number(b.monthlyFee ?? 199)),
      gbpIncluded: Boolean(b.gbpIncluded),
      paymentMethod: b.paymentMethod || "UPI",
      commissionRate: rate,
      commissionAmount,
      status: status === "Passed to Developer" ? "Proposal Sent" : status,
      followUpDate: String(b.followUpDate || "").trim(),
      callNotes: String(b.callNotes || "").trim(),
      callCount,
    });

    const lead = typeof created.toObject === "function" ? created.toObject() : created;
    res.status(201).json({ lead, message: "Prospect registered cleanly!" });
  } catch (err) {
    next(err);
  }
}

export async function updateSalesLead(req, res, next) {
  try {
    const existing = await SalesLead.findById(req.params.id).lean();
    if (!existing) return res.status(404).json({ error: "Lead not found." });

    if (!req.user.isDeveloper && existing.salesUserId !== req.user.id) {
      return res.status(403).json({ error: "You can only update your own sales leads." });
    }

    if (existing.convertedClientId && !req.user.isDeveloper) {
      return res.status(400).json({
        error: "This deal has already been passed to the developer and cannot be edited here.",
      });
    }

    const b = req.body;
    const dealAmount =
      b.dealAmount !== undefined ? Math.max(0, Number(b.dealAmount)) : existing.dealAmount;
    const rate = req.user.isDeveloper && b.commissionRate !== undefined
      ? Math.min(100, Math.max(0, Number(b.commissionRate)))
      : existing.commissionRate;

    const patch = {
      ...(b.clientName !== undefined && { clientName: String(b.clientName).trim() }),
      ...(b.businessName !== undefined && { businessName: String(b.businessName).trim() }),
      ...(b.phone !== undefined && {
        phone: String(b.phone).trim(),
        whatsapp: String(b.whatsapp || b.phone).replace(/[^0-9]/g, ""),
      }),
      ...(b.email !== undefined && { email: String(b.email).trim() }),
      ...(b.city !== undefined && { city: String(b.city).trim() }),
      ...(b.businessCategory !== undefined && { businessCategory: String(b.businessCategory).trim() }),
      ...(b.packageName !== undefined && { packageName: String(b.packageName).trim() }),
      ...(b.selectedModules !== undefined && {
        selectedModules: Array.isArray(b.selectedModules) ? b.selectedModules : [],
      }),
      ...(b.requirements !== undefined && { requirements: String(b.requirements).trim() }),
      ...(b.referenceLinks !== undefined && { referenceLinks: String(b.referenceLinks).trim() }),
      ...(b.assetsReady !== undefined && { assetsReady: String(b.assetsReady).trim() }),
      ...(b.expectedTimeline !== undefined && { expectedTimeline: String(b.expectedTimeline).trim() }),
      dealAmount,
      ...(b.advanceAmount !== undefined && {
        advanceAmount: Math.max(0, Number(b.advanceAmount)),
      }),
      ...(b.monthlyFee !== undefined && { monthlyFee: Math.max(0, Number(b.monthlyFee)) }),
      ...(b.gbpIncluded !== undefined && { gbpIncluded: Boolean(b.gbpIncluded) }),
      ...(b.paymentMethod !== undefined && { paymentMethod: b.paymentMethod }),
      commissionRate: rate,
      commissionAmount: calcCommission(dealAmount, rate),
      ...(b.status !== undefined && b.status !== "Passed to Developer" && { status: b.status }),
      ...(b.followUpDate !== undefined && { followUpDate: String(b.followUpDate).trim() }),
      ...(b.callNotes !== undefined && { callNotes: String(b.callNotes).trim() }),
      ...(b.incrementCall && { callCount: Number(existing.callCount || 0) + 1 }),
    };

    const updated = await SalesLead.findByIdAndUpdate(
      req.params.id,
      { $set: patch },
      { new: true }
    ).lean();

    res.json({ lead: updated, message: "Lead updated." });
  } catch (err) {
    next(err);
  }
}

export async function deleteSalesLead(req, res, next) {
  try {
    const existing = await SalesLead.findById(req.params.id).lean();
    if (!existing) return res.status(404).json({ error: "Lead not found." });

    if (!req.user.isDeveloper && existing.salesUserId !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own leads." });
    }
    if (existing.convertedClientId && !req.user.isDeveloper) {
      return res
        .status(400)
        .json({ error: "Passed deals are locked. Ask the developer to remove if cancelled." });
    }

    await SalesLead.findByIdAndDelete(req.params.id);
    res.json({ message: "Lead removed." });
  } catch (err) {
    next(err);
  }
}

/**
 * Pass a successful closed deal from Salesperson -> Developer Clients & Vault queue
 */
export async function passLeadToDeveloper(req, res, next) {
  try {
    const lead = await SalesLead.findById(req.params.id).lean();
    if (!lead) return res.status(404).json({ error: "Lead not found." });

    if (!req.user.isDeveloper && lead.salesUserId !== req.user.id) {
      return res.status(403).json({ error: "You can only pass your own deals." });
    }

    if (lead.convertedClientId) {
      const existingClient = await Client.findById(lead.convertedClientId).lean();
      if (existingClient) {
        return res.json({
          lead,
          deal: sanitizeClientProgress(existingClient),
          alreadyPassed: true,
          message: "Deal was already passed to developer.",
        });
      }
    }

    // Allow final details override at moment of closing/handoff
    const b = req.body || {};
    const dealAmount = Math.max(0, Number(b.dealAmount ?? lead.dealAmount ?? 6500));
    const advanceAmount = Math.max(0, Number(b.advanceAmount ?? lead.advanceAmount ?? 0));
    const monthlyFee = Math.max(0, Number(b.monthlyFee ?? lead.monthlyFee ?? 199));
    const gbpIncluded = b.gbpIncluded !== undefined ? Boolean(b.gbpIncluded) : Boolean(lead.gbpIncluded);
    const packageName = String(b.packageName || lead.packageName || "Frontend Website").trim();
    const selectedModules = Array.isArray(b.selectedModules) ? b.selectedModules : lead.selectedModules || [];
    const requirements = String(b.requirements !== undefined ? b.requirements : lead.requirements || "").trim();
    const referenceLinks = String(b.referenceLinks !== undefined ? b.referenceLinks : lead.referenceLinks || "").trim();
    const assetsReady = String(b.assetsReady !== undefined ? b.assetsReady : lead.assetsReady || "To be collected").trim();
    const expectedTimeline = String(b.expectedTimeline !== undefined ? b.expectedTimeline : lead.expectedTimeline || "7–10 Days").trim();
    const paymentMethod = b.paymentMethod || lead.paymentMethod || "UPI";

    const mergedLead = {
      ...lead,
      packageName,
      selectedModules,
      requirements,
      referenceLinks,
      assetsReady,
      expectedTimeline,
      dealAmount,
      advanceAmount,
      monthlyFee,
      gbpIncluded,
    };

    const rate = Number(lead.commissionRate ?? req.user.commissionRate ?? 15);
    const commissionAmount = calcCommission(dealAmount, rate);
    const paymentStatus =
      advanceAmount >= dealAmount && dealAmount > 0
        ? "Paid"
        : advanceAmount > 0
        ? "Partial"
        : "Pending";

    const techDefaults = ["React", "Tailwind CSS"];
    const today = new Date().toISOString().slice(0, 10);
    const billingDay = Math.min(new Date().getDate(), 28);

    // Ensure default tags exist harmlessly
    for (const name of techDefaults) {
      const exists = await TechStack.findOne({ name }).lean();
      if (!exists) await TechStack.create({ name, category: "Frontend", isPermanent: true });
    }

    const requirementsSummary = buildRequirementsSummary(mergedLead);
    const projectTitle = `${lead.businessName || lead.clientName} — ${packageName}`;

    const clientDoc = await Client.create({
      clientName: lead.clientName,
      businessName: lead.businessName || lead.clientName,
      phone: lead.phone,
      whatsapp: lead.whatsapp || String(lead.phone).replace(/[^0-9]/g, ""),
      clientEmail: lead.email || "",
      city: lead.city || "Midnapore",
      projectTitle,
      packageName,
      servicesIncluded:
        selectedModules.length > 0 ? selectedModules : ["Frontend Website Build"],
      projectStatus: "Lead",
      startDate: today,
      techStack: techDefaults,
      projectAmount: dealAmount,
      projectPaid: advanceAmount,
      projectPaymentStatus: paymentStatus,
      maintenanceActive: monthlyFee > 0,
      monthlyFee,
      gbpIncluded,
      billingDay,
      nextDueDate: addOneMonth(today),
      salesUserId: lead.salesUserId,
      salesUserName: lead.salesUserName || req.user.name,
      salesLeadId: String(lead._id),
      handoffStatus: "Pending Acceptance",
      requirementsSummary,
      targetDeadline: expectedTimeline,
      assetsStatus: assetsReady,
      commissionEnabled: rate > 0,
      commissionPartner: lead.salesUserName || req.user.name,
      commissionType: "percent",
      commissionRate: rate,
      commissionAppliesTo: "project",
      commissionAmount,
      commissionPaid: 0,
      commissionStatus: rate > 0 && commissionAmount > 0 ? "Pending" : "None",
      notes: `Passed by ${lead.salesUserName || req.user.name} on ${today}.\n${requirementsSummary}`,
    });

    if (advanceAmount > 0) {
      await Payment.create({
        clientId: String(clientDoc._id),
        clientName: clientDoc.clientName,
        businessName: clientDoc.businessName,
        type: "project",
        amount: advanceAmount,
        date: today,
        method: paymentMethod,
        partnerName: lead.salesUserName || req.user.name,
        notes: `Advance collected on deal close by ${lead.salesUserName || req.user.name}`,
      });
    }

    const updatedLead = await SalesLead.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          packageName,
          selectedModules,
          requirements,
          referenceLinks,
          assetsReady,
          expectedTimeline,
          dealAmount,
          advanceAmount,
          monthlyFee,
          gbpIncluded,
          paymentMethod,
          commissionAmount,
          status: "Passed to Developer",
          handoffStatus: "Pending Developer",
          handoffAt: new Date().toISOString(),
          convertedClientId: String(clientDoc._id),
        },
      },
      { new: true }
    ).lean();

    res.status(201).json({
      lead: updatedLead,
      deal: sanitizeClientProgress(clientDoc),
      message: `Deal for ${lead.clientName} passed to Developer queue!`,
    });
  } catch (err) {
    next(err);
  }
}

export async function listPassedDeals(req, res, next) {
  try {
    const clientFilter = req.user.isDeveloper
      ? req.query.salesUserId
        ? { salesUserId: String(req.query.salesUserId) }
        : { salesUserId: { $ne: "" } }
      : { salesUserId: req.user.id };

    const clients = await Client.find(clientFilter)
      .select(
        "_id clientName businessName phone city projectTitle packageName servicesIncluded projectStatus handoffStatus projectAmount projectPaid projectPaymentStatus monthlyFee maintenanceActive gbpIncluded commissionRate commissionAmount commissionPaid commissionStatus liveUrl deliveryDate startDate salesUserId salesUserName salesLeadId requirementsSummary targetDeadline assetsStatus createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    const deals = clients.map((c) => ({
      ...c,
      _id: String(c._id),
      projectPending: Math.max(0, Number(c.projectAmount || 0) - Number(c.projectPaid || 0)),
      commissionPending: Math.max(
        0,
        Number(c.commissionAmount || 0) - Number(c.commissionPaid || 0)
      ),
    }));

    res.json({ deals });
  } catch (err) {
    next(err);
  }
}

/**
 * Developer accepts a handed-off deal -> moves into active build ("In Progress")
 */
export async function acceptDealHandoff(req, res, next) {
  try {
    const client = await Client.findById(req.params.clientId).lean();
    if (!client) return res.status(404).json({ error: "Client deal not found." });

    const nextStatus =
      client.projectStatus === "Lead" ? "In Progress" : client.projectStatus;

    const updated = await Client.findByIdAndUpdate(
      req.params.clientId,
      {
        $set: {
          handoffStatus: nextStatus === "Delivered" ? "Delivered" : "Accepted",
          projectStatus: nextStatus,
        },
      },
      { new: true }
    ).lean();

    if (client.salesLeadId) {
      await SalesLead.findByIdAndUpdate(client.salesLeadId, {
        $set: {
          handoffStatus: nextStatus === "Delivered" ? "Delivered" : "In Build",
        },
      });
    }

    res.json({
      client: sanitizeClientProgress(updated),
      message: `Accepted "${client.clientName}" and moved build to In Progress.`,
    });
  } catch (err) {
    next(err);
  }
}
