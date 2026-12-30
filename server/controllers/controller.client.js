import Client from "../models/model.client.js";
import Payment from "../models/model.payment.js";
import TechStack from "../models/model.techStack.js";
import SalesLead from "../models/model.salesLead.js";
import { encryptSecret, decryptSecret } from "../utils/crypto.js";

function pad(n) {
  return String(n).padStart(2, "0");
}

function getMonthKey(dateStr) {
  if (dateStr && /^\d{4}-\d{2}/.test(dateStr)) return dateStr.slice(0, 7);
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

function addOneMonth(baseDateStr, billingDay = 1) {
  const base = baseDateStr ? new Date(`${baseDateStr}T00:00:00`) : new Date();
  const safe = Number.isNaN(base.getTime()) ? new Date() : base;
  const targetYear = safe.getMonth() === 11 ? safe.getFullYear() + 1 : safe.getFullYear();
  const targetMonth = (safe.getMonth() + 1) % 12;
  const day = Math.min(Math.max(Number(billingDay || safe.getDate()), 1), 28);
  return `${targetYear}-${pad(targetMonth + 1)}-${pad(day)}`;
}

function nextMonthFromMonthKey(monthKey, billingDay = 1) {
  const [yStr, mStr] = String(monthKey || getMonthKey()).split("-");
  const y = Number(yStr);
  const m = Number(mStr) - 1; // 0-indexed
  const nextY = m === 11 ? y + 1 : y;
  const nextM = (m + 1) % 12;
  const day = Math.min(Math.max(Number(billingDay || 1), 1), 28);
  return `${nextY}-${pad(nextM + 1)}-${pad(day)}`;
}

function computeCommissionAmount(client) {
  if (!client.commissionEnabled) return 0;
  const base =
    client.commissionAppliesTo === "all"
      ? Number(client.projectAmount || 0) + Number(client.totalMaintenanceCollected || 0)
      : Number(client.projectAmount || 0);
  if (client.commissionType === "fixed") {
    return Math.max(0, Math.round(Number(client.commissionFixedAmount || 0)));
  }
  const rate = Math.max(0, Number(client.commissionRate || 0));
  return Math.round((base * rate) / 100);
}

function computeCommissionStatus(enabled, amount, paid) {
  if (!enabled || amount <= 0) return "None";
  if (paid >= amount) return "Paid";
  if (paid > 0) return "Partial";
  return "Pending";
}

function computeProjectPaymentStatus(amount, paid) {
  if (amount <= 0 && paid <= 0) return "Pending";
  if (paid >= amount && amount > 0) return "Paid";
  if (paid > 0) return "Partial";
  return "Pending";
}

function formatClientForAdmin(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  const decryptedPassword = plain.accessPasswordEncrypted
    ? decryptSecret(plain.accessPasswordEncrypted)
    : "";
  const extraCredentials = Array.isArray(plain.extraCredentials)
    ? plain.extraCredentials.map((item) => ({
        label: item.label || "",
        identifier: item.identifier || "",
        password: item.encryptedPassword ? decryptSecret(item.encryptedPassword) : "",
        note: item.note || "",
      }))
    : [];

  const today = new Date().toISOString().slice(0, 10);
  const currMonth = getMonthKey();
  let maintenanceDueState = "inactive";
  let daysUntilDue = null;

  if (plain.maintenanceActive) {
    if (plain.nextDueDate) {
      const diffMs =
        new Date(`${plain.nextDueDate}T00:00:00`).getTime() -
        new Date(`${today}T00:00:00`).getTime();
      daysUntilDue = Math.round(diffMs / 86400000);
      if (daysUntilDue < 0) maintenanceDueState = "overdue";
      else if (daysUntilDue <= 5) maintenanceDueState = "due_soon";
      else if (plain.lastCollectedMonth === currMonth) maintenanceDueState = "paid";
      else maintenanceDueState = "upcoming";
    } else if (plain.lastCollectedMonth === currMonth) {
      maintenanceDueState = "paid";
    } else {
      maintenanceDueState = "due_soon";
    }
  }

  const projectPending = Math.max(0, Number(plain.projectAmount || 0) - Number(plain.projectPaid || 0));
  const commissionPending = Math.max(
    0,
    Number(plain.commissionAmount || 0) - Number(plain.commissionPaid || 0)
  );
  const totalRevenueFromClient =
    Number(plain.projectPaid || 0) + Number(plain.totalMaintenanceCollected || 0);

  return {
    ...plain,
    accessPassword: decryptedPassword,
    accessPasswordEncrypted: undefined,
    extraCredentials,
    projectPending,
    commissionPending,
    totalRevenueFromClient,
    maintenanceDueState,
    daysUntilDue,
  };
}

async function ensureCustomTechTags(tags = []) {
  for (const raw of tags) {
    const name = String(raw || "").trim();
    if (!name) continue;
    const exists = await TechStack.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    }).lean();
    if (!exists) {
      await TechStack.create({ name, category: "Tools", color: "#f59e0b", isPermanent: true });
    }
  }
}

export async function listClients(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "All") {
      filter.projectStatus = req.query.status;
    }
    if (req.query.maintenance === "active") {
      filter.maintenanceActive = true;
    }
    const rows = await Client.find(filter).sort({ createdAt: -1 }).lean();
    let clients = rows.map(formatClientForAdmin);

    if (req.query.q) {
      const q = String(req.query.q).trim().toLowerCase();
      clients = clients.filter(
        (c) =>
          c.clientName.toLowerCase().includes(q) ||
          c.businessName.toLowerCase().includes(q) ||
          c.projectTitle.toLowerCase().includes(q) ||
          (c.accessEmail || "").toLowerCase().includes(q) ||
          (c.city || "").toLowerCase().includes(q) ||
          (c.techStack || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    res.json({ clients });
  } catch (err) {
    next(err);
  }
}

export async function getClient(req, res, next) {
  try {
    const doc = await Client.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: "Client not found." });
    const payments = await Payment.find({ clientId: String(doc._id) })
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json({ client: formatClientForAdmin(doc), payments });
  } catch (err) {
    next(err);
  }
}

export async function createClient(req, res, next) {
  try {
    const b = req.body;
    if (!b.clientName || !b.projectTitle) {
      return res
        .status(400)
        .json({ error: "Client name and short project title are required." });
    }
    const resolvedBusiness = String(b.businessName || b.clientName).trim();

    const techStack = Array.isArray(b.techStack)
      ? [...new Set(b.techStack.map((t) => String(t).trim()).filter(Boolean))]
      : [];

    if (b.saveNewTechPermanently !== false && techStack.length > 0) {
      await ensureCustomTechTags(techStack);
    }

    const projectAmount = Math.max(0, Number(b.projectAmount ?? 6500));
    const projectPaid = Math.max(0, Number(b.projectPaid ?? 0));
    const monthlyFee = Math.max(0, Number(b.monthlyFee ?? 199));
    const billingDay = Math.min(Math.max(Number(b.billingDay || 1), 1), 28);

    const draft = {
      commissionEnabled: Boolean(b.commissionEnabled),
      commissionType: b.commissionType === "fixed" ? "fixed" : "percent",
      commissionRate: Number(b.commissionRate ?? 15),
      commissionFixedAmount: Number(b.commissionFixedAmount ?? 0),
      commissionAppliesTo: b.commissionAppliesTo === "all" ? "all" : "project",
      projectAmount,
      totalMaintenanceCollected: Number(b.totalMaintenanceCollected ?? 0),
    };
    const commissionAmount = computeCommissionAmount(draft);
    const commissionPaid = Math.max(0, Number(b.commissionPaid ?? 0));

    const extraCredentials = Array.isArray(b.extraCredentials)
      ? b.extraCredentials
          .filter((item) => item && (item.label || item.identifier || item.password))
          .map((item) => ({
            label: String(item.label || "").trim(),
            identifier: String(item.identifier || "").trim(),
            encryptedPassword: item.password ? encryptSecret(item.password) : "",
            note: String(item.note || "").trim(),
          }))
      : [];

    const client = await Client.create({
      clientName: String(b.clientName).trim(),
      businessName: resolvedBusiness,
      phone: String(b.phone || "").trim(),
      whatsapp: String(b.whatsapp || b.phone || "").replace(/[^0-9]/g, ""),
      clientEmail: String(b.clientEmail || "").trim(),
      city: String(b.city || "Midnapore").trim(),
      projectTitle: String(b.projectTitle).trim(),
      packageName: String(b.packageName || "Starter Launch").trim(),
      servicesIncluded: Array.isArray(b.servicesIncluded)
        ? b.servicesIncluded
        : ["Website Development"],
      projectStatus: b.projectStatus || "In Progress",
      startDate: b.startDate || new Date().toISOString().slice(0, 10),
      deliveryDate: b.deliveryDate || "",
      liveUrl: String(b.liveUrl || "").trim(),
      repoUrl: String(b.repoUrl || "").trim(),
      domainName: String(b.domainName || "").trim(),
      domainExpiryDate: b.domainExpiryDate || "",
      accessEmail: String(b.accessEmail || "").trim(),
      accessPasswordEncrypted: b.accessPassword ? encryptSecret(b.accessPassword) : "",
      credentialNotes: String(b.credentialNotes || "").trim(),
      extraCredentials,
      techStack,
      projectAmount,
      projectPaid,
      projectPaymentStatus: computeProjectPaymentStatus(projectAmount, projectPaid),
      completedAt: b.projectStatus === "Delivered" ? b.completedAt || new Date().toISOString().slice(0, 10) : "",
      maintenanceActive: b.maintenanceActive !== undefined ? Boolean(b.maintenanceActive) : true,
      monthlyFee,
      gbpIncluded: Boolean(b.gbpIncluded),
      billingDay,
      nextDueDate: b.nextDueDate || addOneMonth(b.startDate, billingDay),
      lastCollectedMonth: b.lastCollectedMonth || "",
      lastCollectedAt: b.lastCollectedAt || "",
      totalMaintenanceCollected: Number(b.totalMaintenanceCollected ?? 0),
      commissionEnabled: Boolean(b.commissionEnabled),
      commissionPartner: String(b.commissionPartner || "").trim(),
      commissionType: draft.commissionType,
      commissionRate: draft.commissionRate,
      commissionFixedAmount: draft.commissionFixedAmount,
      commissionAppliesTo: draft.commissionAppliesTo,
      commissionAmount,
      commissionPaid,
      commissionStatus: computeCommissionStatus(draft.commissionEnabled, commissionAmount, commissionPaid),
      notes: String(b.notes || "").trim(),
      isDemo: false,
    });

    // If an initial advance/paid amount was entered on creation, record a ledger entry automatically
    if (b.recordInitialPayment !== false && projectPaid > 0) {
      await Payment.create({
        clientId: String(client._id),
        clientName: client.clientName,
        businessName: client.businessName,
        type: "project",
        amount: projectPaid,
        date: b.startDate || new Date().toISOString().slice(0, 10),
        method: b.initialPaymentMethod || "UPI",
        notes: projectPaid >= projectAmount ? "Full project payment" : "Advance / initial payment",
      });
    }

    res.status(201).json({ client: formatClientForAdmin(client) });
  } catch (err) {
    next(err);
  }
}

export async function updateClient(req, res, next) {
  try {
    const existing = await Client.findById(req.params.id).lean();
    if (!existing) return res.status(404).json({ error: "Client not found." });

    const b = req.body;
    const techStack =
      b.techStack !== undefined
        ? [...new Set((Array.isArray(b.techStack) ? b.techStack : []).map((t) => String(t).trim()).filter(Boolean))]
        : existing.techStack;

    if (b.saveNewTechPermanently !== false && Array.isArray(b.techStack)) {
      await ensureCustomTechTags(techStack);
    }

    const projectAmount =
      b.projectAmount !== undefined ? Math.max(0, Number(b.projectAmount)) : existing.projectAmount;
    const projectPaid =
      b.projectPaid !== undefined ? Math.max(0, Number(b.projectPaid)) : existing.projectPaid;
    const commissionEnabled =
      b.commissionEnabled !== undefined ? Boolean(b.commissionEnabled) : existing.commissionEnabled;
    const commissionType = b.commissionType !== undefined ? b.commissionType : existing.commissionType;
    const commissionRate =
      b.commissionRate !== undefined ? Number(b.commissionRate) : existing.commissionRate;
    const commissionFixedAmount =
      b.commissionFixedAmount !== undefined
        ? Number(b.commissionFixedAmount)
        : existing.commissionFixedAmount;
    const commissionAppliesTo =
      b.commissionAppliesTo !== undefined ? b.commissionAppliesTo : existing.commissionAppliesTo;
    const commissionPaid =
      b.commissionPaid !== undefined ? Math.max(0, Number(b.commissionPaid)) : existing.commissionPaid;

    const commissionAmount = computeCommissionAmount({
      commissionEnabled,
      commissionType,
      commissionRate,
      commissionFixedAmount,
      commissionAppliesTo,
      projectAmount,
      totalMaintenanceCollected: existing.totalMaintenanceCollected,
    });

    const patch = {
      ...(b.clientName !== undefined && { clientName: String(b.clientName).trim() }),
      ...(b.businessName !== undefined && { businessName: String(b.businessName).trim() }),
      ...(b.phone !== undefined && { phone: String(b.phone).trim() }),
      ...(b.whatsapp !== undefined && { whatsapp: String(b.whatsapp).replace(/[^0-9]/g, "") }),
      ...(b.clientEmail !== undefined && { clientEmail: String(b.clientEmail).trim() }),
      ...(b.city !== undefined && { city: String(b.city).trim() }),
      ...(b.projectTitle !== undefined && { projectTitle: String(b.projectTitle).trim() }),
      ...(b.packageName !== undefined && { packageName: String(b.packageName).trim() }),
      ...(b.servicesIncluded !== undefined && { servicesIncluded: b.servicesIncluded }),
      ...(b.projectStatus !== undefined && { projectStatus: b.projectStatus }),
      ...(b.startDate !== undefined && { startDate: b.startDate }),
      ...(b.deliveryDate !== undefined && { deliveryDate: b.deliveryDate }),
      ...(b.liveUrl !== undefined && { liveUrl: String(b.liveUrl).trim() }),
      ...(b.repoUrl !== undefined && { repoUrl: String(b.repoUrl).trim() }),
      ...(b.domainName !== undefined && { domainName: String(b.domainName).trim() }),
      ...(b.domainExpiryDate !== undefined && { domainExpiryDate: b.domainExpiryDate }),
      ...(b.accessEmail !== undefined && { accessEmail: String(b.accessEmail).trim() }),
      ...(b.accessPassword !== undefined && {
        accessPasswordEncrypted: b.accessPassword ? encryptSecret(b.accessPassword) : "",
      }),
      ...(b.credentialNotes !== undefined && { credentialNotes: String(b.credentialNotes).trim() }),
      ...(b.extraCredentials !== undefined && {
        extraCredentials: (Array.isArray(b.extraCredentials) ? b.extraCredentials : []).map((item) => ({
          label: String(item.label || "").trim(),
          identifier: String(item.identifier || "").trim(),
          encryptedPassword: item.password ? encryptSecret(item.password) : "",
          note: String(item.note || "").trim(),
        })),
      }),
      techStack,
      projectAmount,
      projectPaid,
      projectPaymentStatus: computeProjectPaymentStatus(projectAmount, projectPaid),
      ...(b.maintenanceActive !== undefined && { maintenanceActive: Boolean(b.maintenanceActive) }),
      ...(b.monthlyFee !== undefined && { monthlyFee: Math.max(0, Number(b.monthlyFee)) }),
      ...(b.gbpIncluded !== undefined && { gbpIncluded: Boolean(b.gbpIncluded) }),
      ...(b.billingDay !== undefined && {
        billingDay: Math.min(Math.max(Number(b.billingDay || 1), 1), 28),
      }),
      ...(b.nextDueDate !== undefined && { nextDueDate: b.nextDueDate }),
      commissionEnabled,
      ...(b.commissionPartner !== undefined && {
        commissionPartner: String(b.commissionPartner).trim(),
      }),
      ...(b.requirementsSummary !== undefined && {
        requirementsSummary: String(b.requirementsSummary).trim(),
      }),
      ...(b.handoffStatus !== undefined && { handoffStatus: b.handoffStatus }),
      ...(b.projectStatus === "Delivered" && existing.salesLeadId && { handoffStatus: "Delivered" }),
      ...(b.projectStatus === "In Progress" &&
        existing.handoffStatus === "Pending Acceptance" && { handoffStatus: "Accepted" }),
      commissionType,
      commissionRate,
      commissionFixedAmount,
      commissionAppliesTo,
      commissionAmount,
      commissionPaid,
      commissionStatus: computeCommissionStatus(commissionEnabled, commissionAmount, commissionPaid),
      ...(b.notes !== undefined && { notes: String(b.notes).trim() }),
      ...(b.isDemo !== undefined && { isDemo: Boolean(b.isDemo) }),
    };

    const updated = await Client.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });

    if (existing.salesLeadId) {
      const nextHandoff =
        patch.handoffStatus === "Delivered" || b.projectStatus === "Delivered"
          ? "Delivered"
          : b.projectStatus === "In Progress"
          ? "In Build"
          : undefined;
      if (nextHandoff) {
        await SalesLead.findByIdAndUpdate(existing.salesLeadId, {
          $set: { handoffStatus: nextHandoff },
        });
      }
    }

    res.json({ client: formatClientForAdmin(updated) });
  } catch (err) {
    next(err);
  }
}

export async function deleteClient(req, res, next) {
  try {
    const removed = await Client.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Client not found." });
    if (req.query.deletePayments === "true") {
      await Payment.deleteMany({ clientId: String(req.params.id) });
    }
    res.json({ message: "Client deleted." });
  } catch (err) {
    next(err);
  }
}

/**
 * Action: Mark project completed & collect project payment (partial or full remaining balance)
 */
export async function completeAndCollect(req, res, next) {
  try {
    const client = await Client.findById(req.params.id).lean();
    if (!client) return res.status(404).json({ error: "Client not found." });

    const remaining = Math.max(0, Number(client.projectAmount || 0) - Number(client.projectPaid || 0));
    const collectedAmount =
      req.body.amount !== undefined ? Math.max(0, Number(req.body.amount)) : remaining;
    const method = req.body.method || "UPI";
    const date = req.body.date || new Date().toISOString().slice(0, 10);
    const notes = req.body.notes || "Project completion & payment collected";

    const newProjectPaid = Number(client.projectPaid || 0) + collectedAmount;
    const markDelivered = req.body.markDelivered !== false;

    const commissionAmount = computeCommissionAmount({
      ...client,
      projectAmount: client.projectAmount,
    });

    const patch = {
      projectPaid: newProjectPaid,
      projectPaymentStatus: computeProjectPaymentStatus(client.projectAmount, newProjectPaid),
      commissionAmount,
      commissionStatus: computeCommissionStatus(
        client.commissionEnabled,
        commissionAmount,
        client.commissionPaid
      ),
      ...(markDelivered && {
        projectStatus: "Delivered",
        ...(client.salesLeadId && { handoffStatus: "Delivered" }),
        completedAt: client.completedAt || date,
        deliveryDate: client.deliveryDate || date,
      }),
    };

    const updated = await Client.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });

    if (markDelivered && client.salesLeadId) {
      await SalesLead.findByIdAndUpdate(client.salesLeadId, {
        $set: { handoffStatus: "Delivered" },
      });
    }

    let payment = null;
    if (collectedAmount > 0) {
      payment = await Payment.create({
        clientId: String(client._id),
        clientName: client.clientName,
        businessName: client.businessName,
        type: "project",
        amount: collectedAmount,
        date,
        method,
        notes,
      });
    }

    res.json({
      client: formatClientForAdmin(updated),
      payment,
      message: collectedAmount > 0
        ? `Collected ₹${collectedAmount.toLocaleString("en-IN")} & updated project status.`
        : "Project marked completed.",
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Action: Collect recurring monthly maintenance / rental payment & advance nextDueDate by 1 month
 */
export async function collectMaintenance(req, res, next) {
  try {
    const client = await Client.findById(req.params.id).lean();
    if (!client) return res.status(404).json({ error: "Client not found." });

    const amount = Math.max(
      0,
      Number(req.body.amount !== undefined ? req.body.amount : client.monthlyFee || 199)
    );
    if (amount <= 0) {
      return res.status(400).json({ error: "Monthly rental amount must be greater than 0." });
    }

    const date = req.body.date || new Date().toISOString().slice(0, 10);
    const billingMonth = req.body.billingMonth || getMonthKey(client.nextDueDate || date);
    const method = req.body.method || "UPI";
    const notes = req.body.notes || `Monthly maintenance rental for ${billingMonth}`;

    const newTotalMaint = Number(client.totalMaintenanceCollected || 0) + amount;
    const nextDueDate = nextMonthFromMonthKey(billingMonth, client.billingDay || 1);

    const commissionAmount = computeCommissionAmount({
      ...client,
      totalMaintenanceCollected: newTotalMaint,
    });

    const patch = {
      totalMaintenanceCollected: newTotalMaint,
      lastCollectedMonth: billingMonth,
      lastCollectedAt: date,
      nextDueDate,
      monthlyFee: req.body.updateMonthlyFee ? amount : client.monthlyFee,
      commissionAmount,
      commissionStatus: computeCommissionStatus(
        client.commissionEnabled,
        commissionAmount,
        client.commissionPaid
      ),
    };

    const updated = await Client.findByIdAndUpdate(req.params.id, { $set: patch }, { new: true });

    const payment = await Payment.create({
      clientId: String(client._id),
      clientName: client.clientName,
      businessName: client.businessName,
      type: "maintenance",
      amount,
      date,
      billingMonth,
      method,
      notes,
    });

    res.json({
      client: formatClientForAdmin(updated),
      payment,
      message: `Collected ₹${amount.toLocaleString("en-IN")} for ${billingMonth}. Next due: ${nextDueDate}.`,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Action: Record partner commission payout for a client
 */
export async function payCommission(req, res, next) {
  try {
    const client = await Client.findById(req.params.id).lean();
    if (!client) return res.status(404).json({ error: "Client not found." });

    const pending = Math.max(0, Number(client.commissionAmount || 0) - Number(client.commissionPaid || 0));
    const amount = Math.max(
      0,
      Number(req.body.amount !== undefined ? req.body.amount : pending)
    );
    if (amount <= 0) {
      return res.status(400).json({ error: "Commission payout amount must be greater than 0." });
    }

    const date = req.body.date || new Date().toISOString().slice(0, 10);
    const method = req.body.method || "UPI";
    const partnerName = req.body.partnerName || client.commissionPartner || "Sales Partner";
    const notes = req.body.notes || `Commission payout to ${partnerName}`;

    const newPaid = Number(client.commissionPaid || 0) + amount;
    const status = computeCommissionStatus(client.commissionEnabled, client.commissionAmount, newPaid);

    const updated = await Client.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          commissionPaid: newPaid,
          commissionPartner: partnerName,
          commissionStatus: status,
        },
      },
      { new: true }
    );

    const payment = await Payment.create({
      clientId: String(client._id),
      clientName: client.clientName,
      businessName: client.businessName,
      type: "commission_payout",
      amount,
      date,
      partnerName,
      method,
      notes,
    });

    res.json({
      client: formatClientForAdmin(updated),
      payment,
      message: `Recorded ₹${amount.toLocaleString("en-IN")} commission payout to ${partnerName}.`,
    });
  } catch (err) {
    next(err);
  }
}
