import Client from "../models/model.client.js";
import Payment from "../models/model.payment.js";
import Project from "../models/model.project.js";
import Inquiry from "../models/model.inquiry.js";
import Package from "../models/model.package.js";
import SalesLead from "../models/model.salesLead.js";
import User from "../models/model.user.js";
import TrackingEvent from "../models/model.trackingEvent.js";

function pad(n) {
  return String(n).padStart(2, "0");
}

function getMonthLabel(monthKey) {
  const [y, m] = monthKey.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
  });
}

export async function getOverviewAnalytics(_req, res, next) {
  try {
    const [clients, payments, projectsCount, inquiries, packagesCount, salesLeads, salesUsers, trackingEvents] =
      await Promise.all([
        Client.find().lean(),
        Payment.find().sort({ date: -1, createdAt: -1 }).lean(),
        Project.countDocuments(),
        Inquiry.find().lean(),
        Package.countDocuments({ active: true }),
        SalesLead.find().lean(),
        User.find({ role: "sales" }).select("-passwordHash").lean(),
        TrackingEvent.find().sort({ createdAt: -1 }).lean(),
      ]);

    const today = new Date().toISOString().slice(0, 10);
    const currentMonth = today.slice(0, 7);

    // Revenue breakdowns from payments ledger
    let projectRevenue = 0;
    let maintenanceRevenue = 0;
    let addonRevenue = 0;
    let totalCommissionPaidOut = 0;
    let totalRefunds = 0;
    let collectedThisMonth = 0;

    for (const p of payments) {
      const amt = Number(p.amount || 0);
      const isCurrMonth = String(p.date || "").startsWith(currentMonth);
      if (p.type === "project") {
        projectRevenue += amt;
        if (isCurrMonth) collectedThisMonth += amt;
      } else if (p.type === "maintenance") {
        maintenanceRevenue += amt;
        if (isCurrMonth) collectedThisMonth += amt;
      } else if (p.type === "addon") {
        addonRevenue += amt;
        if (isCurrMonth) collectedThisMonth += amt;
      } else if (p.type === "commission_payout") {
        totalCommissionPaidOut += amt;
      } else if (p.type === "refund") {
        totalRefunds += amt;
      }
    }

    const totalRevenueCollected =
      projectRevenue + maintenanceRevenue + addonRevenue - totalRefunds;

    // Client-level receivables, MRR & commissions
    let totalProjectPending = 0;
    let totalProjectBooked = 0;
    let expectedMRR = 0;
    let activeMaintenanceClients = 0;
    let totalCommissionAccrued = 0;
    let totalCommissionPending = 0;
    const dueQueue = [];

    for (const c of clients) {
      totalProjectBooked += Number(c.projectAmount || 0);
      totalProjectPending += Math.max(0, Number(c.projectAmount || 0) - Number(c.projectPaid || 0));

      if (c.commissionEnabled) {
        totalCommissionAccrued += Number(c.commissionAmount || 0);
        totalCommissionPending += Math.max(
          0,
          Number(c.commissionAmount || 0) - Number(c.commissionPaid || 0)
        );
      }

      if (c.maintenanceActive) {
        activeMaintenanceClients += 1;
        expectedMRR += Number(c.monthlyFee || 0);

        const diffMs = c.nextDueDate
          ? new Date(`${c.nextDueDate}T00:00:00`).getTime() -
            new Date(`${today}T00:00:00`).getTime()
          : -1;
        const daysUntilDue = Math.round(diffMs / 86400000);
        const state =
          daysUntilDue < 0
            ? "overdue"
            : daysUntilDue <= 7
            ? "due_soon"
            : c.lastCollectedMonth === currentMonth
            ? "paid"
            : "upcoming";

        if (state === "overdue" || state === "due_soon") {
          dueQueue.push({
            _id: c._id,
            clientName: c.clientName,
            businessName: c.businessName,
            phone: c.phone,
            monthlyFee: Number(c.monthlyFee || 199),
            nextDueDate: c.nextDueDate,
            lastCollectedMonth: c.lastCollectedMonth,
            daysUntilDue,
            state,
          });
        }
      }
    }

    dueQueue.sort((a, b) => a.daysUntilDue - b.daysUntilDue);

    const netProfit = totalRevenueCollected - totalCommissionPaidOut;

    // 6-month chart trend
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      months.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
    }

    const monthlyTrend = months.map((key) => {
      const inMonth = payments.filter((p) => String(p.date || "").startsWith(key));
      const projects = inMonth
        .filter((p) => p.type === "project" || p.type === "addon")
        .reduce((s, p) => s + Number(p.amount || 0), 0);
      const maintenance = inMonth
        .filter((p) => p.type === "maintenance")
        .reduce((s, p) => s + Number(p.amount || 0), 0);
      const commissions = inMonth
        .filter((p) => p.type === "commission_payout")
        .reduce((s, p) => s + Number(p.amount || 0), 0);
      return {
        month: getMonthLabel(key),
        key,
        projects,
        maintenance,
        commissions,
        net: projects + maintenance - commissions,
      };
    });

    const newInquiriesCount = inquiries.filter((i) => i.status === "New").length;

    const statusCounts = clients.reduce((acc, c) => {
      const k = c.projectStatus || "In Progress";
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});

    const handoffQueue = clients
      .filter((c) => c.handoffStatus === "Pending Acceptance" && c.salesUserId)
      .map((c) => ({
        _id: String(c._id),
        clientName: c.clientName,
        businessName: c.businessName,
        phone: c.phone,
        city: c.city,
        projectTitle: c.projectTitle,
        packageName: c.packageName,
        projectAmount: Number(c.projectAmount || 0),
        projectPaid: Number(c.projectPaid || 0),
        monthlyFee: Number(c.monthlyFee || 0),
        gbpIncluded: Boolean(c.gbpIncluded),
        salesUserName: c.salesUserName || c.commissionPartner || "Sales Partner",
        commissionRate: Number(c.commissionRate || 15),
        commissionAmount: Number(c.commissionAmount || 0),
        requirementsSummary: c.requirementsSummary || c.notes || "",
        targetDeadline: c.targetDeadline || "",
        assetsStatus: c.assetsStatus || "",
        createdAt: c.createdAt,
      }));

    const salesLeaderboard = salesUsers.map((u) => {
      const uid = String(u._id);
      const uLeads = salesLeads.filter((l) => l.salesUserId === uid);
      const uDeals = clients.filter((c) => c.salesUserId === uid);
      const earned = uDeals.reduce((s, c) => s + Number(c.commissionAmount || 0), 0);
      const paid = uDeals.reduce((s, c) => s + Number(c.commissionPaid || 0), 0);
      return {
        _id: uid,
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        active: u.active !== false,
        commissionRate: Number(u.commissionRate ?? 15),
        leadsCount: uLeads.length,
        passedDeals: uDeals.length,
        bookedRevenue: uDeals.reduce((s, c) => s + Number(c.projectAmount || 0), 0),
        commissionEarned: earned,
        commissionPaid: paid,
        commissionPending: Math.max(0, earned - paid),
      };
    });

    // Package link & WhatsApp Catalogue tracking summary
    const cataloguePlans = [
      { code: "AWA-01", packageName: "Frontend Website", price: 6500 },
      { code: "AWA-02", packageName: "Frontend + Server System", price: 11500 },
      { code: "AWA-03", packageName: "Server + Payment Gateway", price: 14500 },
      { code: "AWA-04", packageName: "Complete Suite + On-Site SEO", price: 16000 },
    ];

    const statsByCode = new Map(
      cataloguePlans.map((p) => [
        p.code,
        {
          itemCode: p.code,
          packageName: p.packageName,
          price: p.price,
          visits: 0,
          waClicks: 0,
          leads: 0,
          meetings: 0,
        },
      ])
    );

    const sourceBreakdown = {};
    for (const ev of trackingEvents) {
      const src = ev.sourceChannel || "Direct";
      if (!sourceBreakdown[src]) sourceBreakdown[src] = { source: src, visits: 0, conversions: 0 };
      if (ev.eventType === "package_link_visit") sourceBreakdown[src].visits += 1;
      if (ev.eventType === "inquiry_submit" || ev.eventType === "meeting_booked") {
        sourceBreakdown[src].conversions += 1;
      }

      const code = ev.itemCode || "";
      if (!code && !ev.packageName) continue;
      const key = code || ev.packageName;
      if (!statsByCode.has(key)) {
        statsByCode.set(key, {
          itemCode: code || "CUSTOM",
          packageName: ev.packageName || key,
          price: 0,
          visits: 0,
          waClicks: 0,
          leads: 0,
          meetings: 0,
        });
      }
      const row = statsByCode.get(key);
      if (ev.eventType === "package_link_visit") row.visits += 1;
      else if (ev.eventType === "wa_click") row.waClicks += 1;
      else if (ev.eventType === "inquiry_submit") row.leads += 1;
      else if (ev.eventType === "meeting_booked") row.meetings += 1;
    }

    const planRows = Array.from(statsByCode.values()).map((r) => ({
      ...r,
      conversionRate: r.visits > 0 ? Math.round(((r.leads + r.meetings + r.waClicks) / r.visits) * 100) : 0,
    }));

    const packageTracking = {
      totalVisits: trackingEvents.filter((e) => e.eventType === "package_link_visit").length,
      totalWaClicks: trackingEvents.filter((e) => e.eventType === "wa_click").length,
      totalLeadsFromLinks: trackingEvents.filter(
        (e) => e.eventType === "inquiry_submit" || e.eventType === "meeting_booked"
      ).length,
      plans: planRows,
      sources: Object.values(sourceBreakdown).sort((a, b) => b.visits - a.visits),
      recentEvents: trackingEvents.slice(0, 12),
    };

    res.json({
      kpis: {
        totalRevenueCollected,
        projectRevenue,
        maintenanceRevenue,
        addonRevenue,
        totalRefunds,
        collectedThisMonth,
        totalProjectBooked,
        totalProjectPending,
        expectedMRR,
        activeMaintenanceClients,
        totalCommissionAccrued,
        totalCommissionPaidOut,
        totalCommissionPending,
        netProfit,
        totalClients: clients.length,
        deliveredClients: clients.filter((c) => c.projectStatus === "Delivered").length,
        inProgressClients: clients.filter((c) => c.projectStatus === "In Progress").length,
        projectsCount,
        packagesCount,
        newInquiriesCount,
        totalInquiries: inquiries.length,
        activeSalesTeamCount: salesUsers.filter((u) => u.active !== false).length,
        totalSalesLeadsCount: salesLeads.length,
        pendingHandoffsCount: handoffQueue.length,
      },
      dueQueue,
      handoffQueue,
      salesLeaderboard,
      monthlyTrend,
      statusCounts,
      recentPayments: payments.slice(0, 8),
      packageTracking,
    });
  } catch (err) {
    next(err);
  }
}
