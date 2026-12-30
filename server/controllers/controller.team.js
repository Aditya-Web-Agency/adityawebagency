import bcrypt from "bcryptjs";
import User from "../models/model.user.js";
import SalesLead from "../models/model.salesLead.js";
import Client from "../models/model.client.js";

function sanitizeMember(u, stats = {}) {
  return {
    _id: String(u._id),
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone || "",
    commissionRate: Number(u.commissionRate ?? 15),
    active: u.active !== false,
    notes: u.notes || "",
    createdAt: u.createdAt,
    stats: {
      totalLeads: 0,
      passedDeals: 0,
      bookedRevenue: 0,
      commissionEarned: 0,
      commissionPaid: 0,
      commissionPending: 0,
      ...stats,
    },
  };
}

export async function listTeamMembers(_req, res, next) {
  try {
    const [users, leads, clients] = await Promise.all([
      User.find().select("-passwordHash").sort({ createdAt: 1 }).lean(),
      SalesLead.find().lean(),
      Client.find({ salesUserId: { $ne: "" } })
        .select("salesUserId projectAmount projectPaid commissionAmount commissionPaid")
        .lean(),
    ]);

    const today = new Date().toISOString().slice(0, 10);

    const members = users.map((u) => {
      const uid = String(u._id);
      const userLeads = leads.filter((l) => l.salesUserId === uid);
      const userClients = clients.filter((c) => c.salesUserId === uid);

      const commissionEarned = userClients.reduce(
        (s, c) => s + Number(c.commissionAmount || 0),
        0
      );
      const commissionPaid = userClients.reduce(
        (s, c) => s + Number(c.commissionPaid || 0),
        0
      );

      return sanitizeMember(u, {
        totalLeads: userLeads.length,
        followUpsDue: userLeads.filter(
          (l) =>
            l.status !== "Passed to Developer" &&
            l.status !== "Lost" &&
            l.followUpDate &&
            l.followUpDate <= today
        ).length,
        passedDeals: userClients.length,
        bookedRevenue: userClients.reduce((s, c) => s + Number(c.projectAmount || 0), 0),
        collectedRevenue: userClients.reduce((s, c) => s + Number(c.projectPaid || 0), 0),
        commissionEarned,
        commissionPaid,
        commissionPending: Math.max(0, commissionEarned - commissionPaid),
      });
    });

    res.json({ members });
  } catch (err) {
    next(err);
  }
}

export async function createSalesMember(req, res, next) {
  try {
    const b = req.body;
    const name = String(b.name || "").trim();
    const email = String(b.email || "").trim().toLowerCase();
    const password = String(b.password || "");
    const phone = String(b.phone || "").trim();
    const commissionRate = Math.min(100, Math.max(0, Number(b.commissionRate ?? 15)));

    if (!name || !email || password.length < 6) {
      return res.status(400).json({
        error: "Name, valid email ID, and a password (at least 6 characters) are required.",
      });
    }

    const exists = await User.findOne({ email }).lean();
    if (exists) {
      return res.status(409).json({
        error: `An account with email "${email}" already exists.`,
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await User.create({
      name,
      email,
      passwordHash,
      role: "sales",
      phone,
      commissionRate,
      active: true,
      notes: String(b.notes || "").trim(),
      createdBy: req.user.id,
    });

    const plain = typeof created.toObject === "function" ? created.toObject() : created;
    res.status(201).json({
      member: sanitizeMember(plain),
      message: `Sales account created for ${name} (${email}).`,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateTeamMember(req, res, next) {
  try {
    const target = await User.findById(req.params.id).lean();
    if (!target) return res.status(404).json({ error: "Team member not found." });

    const b = req.body;
    const patch = {};

    if (b.name !== undefined) patch.name = String(b.name).trim();
    if (b.phone !== undefined) patch.phone = String(b.phone).trim();
    if (b.notes !== undefined) patch.notes = String(b.notes).trim();
    if (b.commissionRate !== undefined) {
      patch.commissionRate = Math.min(100, Math.max(0, Number(b.commissionRate)));
    }
    if (b.active !== undefined) {
      if (String(target._id) === req.user.id && b.active === false) {
        return res.status(400).json({ error: "You cannot deactivate your own active account." });
      }
      patch.active = Boolean(b.active);
    }
    if (b.email !== undefined) {
      const nextEmail = String(b.email).trim().toLowerCase();
      if (nextEmail !== target.email) {
        const dup = await User.findOne({ email: nextEmail }).lean();
        if (dup) return res.status(409).json({ error: `Email "${nextEmail}" is already in use.` });
        patch.email = nextEmail;
      }
    }
    if (b.newPassword) {
      if (String(b.newPassword).length < 6) {
        return res.status(400).json({ error: "New password must be at least 6 characters." });
      }
      patch.passwordHash = await bcrypt.hash(String(b.newPassword), 10);
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: patch },
      { new: true }
    )
      .select("-passwordHash")
      .lean();

    res.json({
      member: sanitizeMember(updated),
      message: "Team member updated successfully.",
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteTeamMember(req, res, next) {
  try {
    if (String(req.params.id) === req.user.id) {
      return res.status(400).json({ error: "You cannot delete your own account." });
    }
    const target = await User.findById(req.params.id).lean();
    if (!target) return res.status(404).json({ error: "Team member not found." });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: `Removed account for ${target.name}.` });
  } catch (err) {
    next(err);
  }
}
