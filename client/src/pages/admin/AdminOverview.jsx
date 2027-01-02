import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  IndianRupee,
  TrendingUp,
  Users,
  CalendarClock,
  Percent,
  Inbox,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  UserCheck,
  Sparkles,
  Phone,
  Check,
  Link2,
  Copy,
  MousePointerClick,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { apiRequest, formatINR } from "../../services/api";

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [collectingId, setCollectingId] = useState("");
  const [acceptingId, setAcceptingId] = useState("");
  const [copiedCode, setCopiedCode] = useState("");
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/analytics/overview");
      setData(res);
    } catch (err) {
      setToast(err.message || "Failed to load overview");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const quickCollect = async (item) => {
    setCollectingId(item._id);
    try {
      const res = await apiRequest(`/clients/${item._id}/collect-maintenance`, {
        method: "POST",
        body: JSON.stringify({ amount: item.monthlyFee, method: "UPI" }),
      });
      setToast(res.message);
      await load();
    } catch (err) {
      setToast(err.message);
    } finally {
      setCollectingId("");
      setTimeout(() => setToast(""), 4000);
    }
  };

  const acceptHandoff = async (deal) => {
    setAcceptingId(deal._id);
    try {
      const res = await apiRequest(`/sales/deals/${deal._id}/accept`, {
        method: "POST",
      });
      setToast(res.message);
      await load();
    } catch (err) {
      setToast(err.message);
    } finally {
      setAcceptingId("");
      setTimeout(() => setToast(""), 4000);
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 bg-white/5 rounded-xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const k = data?.kpis || {};
  const trend = data?.monthlyTrend || [];
  const dueQueue = data?.dueQueue || [];
  const handoffQueue = data?.handoffQueue || [];
  const salesLeaderboard = data?.salesLeaderboard || [];
  const recentPayments = data?.recentPayments || [];
  const pkgTracking = data?.packageTracking || {
    totalVisits: 0,
    totalWaClicks: 0,
    totalLeadsFromLinks: 0,
    plans: [],
    sources: [],
    recentEvents: [],
  };

  const copyPlanLink = async (code, pkgName) => {
    const url = `https://adityawebagency.in/contact?package=${encodeURIComponent(pkgName)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(""), 1800);
    } catch {
      // ignore
    }
  };

  const cards = [
    {
      label: "Total Revenue Earned",
      value: formatINR(k.totalRevenueCollected),
      sub: `Projects ${formatINR(k.projectRevenue)} · Rental ${formatINR(k.maintenanceRevenue)}`,
      icon: IndianRupee,
      tone: "text-amber-400 bg-amber-500/10 border-amber-400/25",
    },
    {
      label: "Net Agency Profit",
      value: formatINR(k.netProfit),
      sub: `After ${formatINR(k.totalCommissionPaidOut)} commissions paid`,
      icon: TrendingUp,
      tone: "text-emerald-400 bg-emerald-500/10 border-emerald-400/25",
    },
    {
      label: "Expected Monthly Rental (MRR)",
      value: `${formatINR(k.expectedMRR)}/mo`,
      sub: `${k.activeMaintenanceClients || 0} active maintenance clients`,
      icon: CalendarClock,
      tone: "text-sky-400 bg-sky-500/10 border-sky-400/25",
    },
    {
      label: "Pending Commissions",
      value: formatINR(k.totalCommissionPending),
      sub: `Total accrued: ${formatINR(k.totalCommissionAccrued)}`,
      icon: Percent,
      tone: "text-purple-400 bg-purple-500/10 border-purple-400/25",
    },
  ];

  const TYPE_BADGE = {
    project: "bg-amber-500/15 text-amber-300",
    maintenance: "bg-emerald-500/15 text-emerald-300",
    addon: "bg-sky-500/15 text-sky-300",
    commission_payout: "bg-purple-500/15 text-purple-300",
    refund: "bg-red-500/15 text-red-300",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Business Overview</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Live revenue, monthly rentals, pending balances & partner commissions.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-zinc-400">{c.label}</span>
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${c.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-3">
                {c.value}
              </div>
              <div className="text-xs text-zinc-400 mt-1">{c.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Incoming Deals Passed by Sales Team */}
      {handoffQueue.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-br from-emerald-500/12 via-[#101015] to-amber-500/10 border border-emerald-400/35 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h2 className="text-base sm:text-lg font-bold text-white">
                New Deals Passed by Sales ({handoffQueue.length})
              </h2>
            </div>
            <Link to="/admin/clients" className="text-xs font-semibold text-emerald-300 hover:underline">
              Open Clients &amp; Vault →
            </Link>
          </div>

          <div className="grid lg:grid-cols-2 gap-3.5">
            {handoffQueue.map((deal) => (
              <div
                key={deal._id}
                className="rounded-2xl bg-black/55 border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white text-base">{deal.clientName}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">
                        Closed by {deal.salesUserName}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5">
                      {deal.projectTitle} · {deal.city}
                    </div>
                    {deal.phone && (
                      <div className="inline-flex items-center gap-1 text-xs font-mono text-zinc-300 mt-1">
                        <Phone className="w-3 h-3 text-amber-400" /> {deal.phone}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm font-bold text-amber-300">
                      {formatINR(deal.projectAmount)}
                    </div>
                    <div className="font-mono text-[10px] text-emerald-400">
                      Adv: {formatINR(deal.projectPaid)}
                    </div>
                  </div>
                </div>

                {deal.requirementsSummary && (
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 text-xs text-zinc-300 whitespace-pre-line leading-relaxed max-h-32 overflow-y-auto">
                    {deal.requirementsSummary}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-[11px] text-purple-300">
                    Comm ({deal.commissionRate}%): {formatINR(deal.commissionAmount)} ·{" "}
                    {deal.monthlyFee > 0 ? `Rent ${formatINR(deal.monthlyFee)}/mo` : "No rent"}
                  </span>
                  <button
                    type="button"
                    disabled={acceptingId === deal._id}
                    onClick={() => acceptHandoff(deal)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-60 text-black text-xs font-bold"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {acceptingId === deal._id ? "Accepting..." : "Accept & Start Build"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick secondary row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Link
          to="/admin/clients"
          className="rounded-2xl bg-[#101015] border border-white/[0.07] p-4 hover:border-amber-400/40 transition-colors"
        >
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Users className="w-3.5 h-3.5 text-amber-400" /> Total Clients
          </div>
          <div className="text-xl font-bold text-white mt-1.5">{k.totalClients || 0}</div>
          <div className="text-[11px] text-zinc-500">
            {k.inProgressClients || 0} building · {k.deliveredClients || 0} delivered
          </div>
        </Link>

        <div className="rounded-2xl bg-[#101015] border border-white/[0.07] p-4">
          <div className="text-xs text-zinc-400">Pending Project Dues</div>
          <div className="text-xl font-bold text-orange-400 mt-1.5">
            {formatINR(k.totalProjectPending)}
          </div>
          <div className="text-[11px] text-zinc-500">
            Booked total: {formatINR(k.totalProjectBooked)}
          </div>
        </div>

        <Link
          to="/admin/team"
          className="rounded-2xl bg-[#101015] border border-white/[0.07] p-4 hover:border-emerald-400/40 transition-colors"
        >
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" /> Sales Team Pipeline
          </div>
          <div className="text-xl font-bold text-white mt-1.5">
            {k.totalSalesLeadsCount || 0} leads
          </div>
          <div className="text-[11px] text-zinc-500">
            {k.activeSalesTeamCount || 0} active sales reps
          </div>
        </Link>

        <Link
          to="/admin/inquiries"
          className="rounded-2xl bg-[#101015] border border-white/[0.07] p-4 hover:border-amber-400/40 transition-colors"
        >
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Inbox className="w-3.5 h-3.5 text-sky-400" /> Site Inquiries
          </div>
          <div className="text-xl font-bold text-white mt-1.5">
            {k.newInquiriesCount || 0} new
          </div>
          <div className="text-[11px] text-zinc-500">{k.totalInquiries || 0} total inquiries</div>
        </Link>

        <Link
          to="/admin/projects"
          className="rounded-2xl bg-[#101015] border border-white/[0.07] p-4 hover:border-amber-400/40 transition-colors col-span-2 lg:col-span-1"
        >
          <div className="text-xs text-zinc-400">Portfolio Live</div>
          <div className="text-xl font-bold text-white mt-1.5">{k.projectsCount || 0}</div>
          <div className="text-[11px] text-zinc-500">{k.packagesCount || 0} active packages</div>
        </Link>
      </div>

      {/* Chart + Due Maintenance Queue */}
      <div className="grid xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-[#101015] border border-white/[0.08] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">6-Month Cashflow Breakdown</h2>
            <span className="text-xs font-mono text-zinc-500">INR</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="#a1a1aa" fontSize={12} />
                <YAxis stroke="#a1a1aa" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111116",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="projects" name="Projects" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="maintenance" name="Monthly Rentals" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="commissions" name="Commissions Paid" fill="#a855f7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl bg-[#101015] border border-white/[0.08] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Monthly Rental Due Queue
            </h2>
            <Link to="/admin/maintenance" className="text-xs text-amber-400 hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {dueQueue.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-zinc-400 text-sm">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2" />
              All monthly rentals are up to date!
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-72 pr-1">
              {dueQueue.map((item) => (
                <div
                  key={item._id}
                  className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-white truncate">
                      {item.businessName}
                    </div>
                    <div className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                      <span
                        className={`px-1.5 py-0.5 rounded font-mono text-[10px] uppercase ${
                          item.state === "overdue"
                            ? "bg-red-500/20 text-red-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {item.state === "overdue"
                          ? `Overdue ${Math.abs(item.daysUntilDue)}d`
                          : item.daysUntilDue === 0
                          ? "Due Today"
                          : `Due in ${item.daysUntilDue}d`}
                      </span>
                      <span className="truncate">{item.nextDueDate}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={collectingId === item._id}
                    onClick={() => quickCollect(item)}
                    className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold shrink-0 disabled:opacity-60"
                  >
                    {collectingId === item._id ? "..." : `Collect ${formatINR(item.monthlyFee)}`}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sales Team Performance Board */}
      <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Sales Team Performance</h2>
          </div>
          <Link to="/admin/team" className="text-xs text-amber-400 hover:underline">
            Manage Team &amp; IDs →
          </Link>
        </div>

        {salesLeaderboard.length === 0 ? (
          <div className="text-xs text-zinc-400 py-3">
            No sales executives created yet. Add your salesperson login in{" "}
            <Link to="/admin/team" className="text-amber-300 underline">
              Sales Team &amp; IDs
            </Link>{" "}
            to start tracking leads, closed deals, and commissions.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[600px]">
              <thead className="text-xs font-mono uppercase text-zinc-500 border-b border-white/[0.07]">
                <tr>
                  <th className="py-2 pr-4">Salesperson</th>
                  <th className="py-2 pr-4">Leads Logged</th>
                  <th className="py-2 pr-4">Deals Passed</th>
                  <th className="py-2 pr-4">Revenue Booked</th>
                  <th className="py-2 text-right">Commission Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {salesLeaderboard.map((rep) => (
                  <tr key={rep._id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-white">{rep.name}</div>
                      <div className="text-[11px] font-mono text-zinc-400">
                        {rep.email} · {rep.commissionRate}%
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono text-zinc-300">{rep.leadsCount}</td>
                    <td className="py-3 pr-4 font-mono text-emerald-400 font-bold">
                      {rep.passedDeals}
                    </td>
                    <td className="py-3 pr-4 font-mono text-amber-300">
                      {formatINR(rep.bookedRevenue)}
                    </td>
                    <td className="py-3 text-right font-mono text-purple-300 font-bold">
                      {formatINR(rep.commissionPending)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Package URL & Catalogue Link Tracking */}
      <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-sky-400" />
              Package Link &amp; WhatsApp Catalogue Tracking
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Live tracking of clicks, WhatsApp taps, briefs &amp; meetings opened via each{" "}
              <span className="font-mono text-zinc-300">/contact?package=...</span> URL.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-400/25 text-sky-300">
              Visits: <strong>{pkgTracking.totalVisits || 0}</strong>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-emerald-300">
              WA Taps: <strong>{pkgTracking.totalWaClicks || 0}</strong>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-amber-300">
              Submissions: <strong>{pkgTracking.totalLeadsFromLinks || 0}</strong>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="text-[11px] font-mono uppercase text-zinc-500 border-b border-white/[0.07]">
              <tr>
                <th className="py-2 pr-4">Item / Plan</th>
                <th className="py-2 pr-4">Link Opens</th>
                <th className="py-2 pr-4">WA Taps</th>
                <th className="py-2 pr-4">Leads + Meets</th>
                <th className="py-2 pr-4">Conversion</th>
                <th className="py-2 text-right">Catalogue URL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {(pkgTracking.plans || []).map((row) => (
                <tr key={row.itemCode + row.packageName} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 font-mono text-[10px] font-bold text-amber-300">
                        {row.itemCode}
                      </span>
                      <span className="font-semibold text-white">{row.packageName}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-sky-300 font-bold">{row.visits}</td>
                  <td className="py-3 pr-4 font-mono text-emerald-300">{row.waClicks}</td>
                  <td className="py-3 pr-4 font-mono text-amber-300">
                    {row.leads + row.meetings}
                  </td>
                  <td className="py-3 pr-4 font-mono text-zinc-300">{row.conversionRate}%</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => copyPlanLink(row.itemCode, row.packageName)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-amber-400 hover:text-black border border-white/10 text-xs font-mono text-zinc-300 transition-colors"
                    >
                      {copiedCode === row.itemCode ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedCode === row.itemCode ? "Copied!" : "Copy URL"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(pkgTracking.sources?.length > 0 || pkgTracking.recentEvents?.length > 0) && (
          <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-white/[0.07]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-2">
                Traffic Sources
              </div>
              <div className="flex flex-wrap gap-2">
                {(pkgTracking.sources || []).map((src) => (
                  <span
                    key={src.source}
                    className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/[0.07] text-xs text-zinc-300"
                  >
                    <strong className="text-white">{src.source}</strong> · {src.visits} visits ·{" "}
                    <span className="text-emerald-300">{src.conversions} conv</span>
                  </span>
                ))}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-2">
                Recent Link Activity
              </div>
              <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                {(pkgTracking.recentEvents || []).slice(0, 5).map((ev) => (
                  <div
                    key={ev._id}
                    className="flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-400"
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <MousePointerClick className="w-3 h-3 text-sky-400 shrink-0" />
                      <span className="text-white">{ev.itemCode || ev.packageName || ev.eventType}</span>
                      <span>· {ev.sourceChannel} ({ev.deviceType})</span>
                    </span>
                    <span className="shrink-0 text-zinc-500">
                      {ev.createdAt
                        ? new Date(ev.createdAt).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Ledger Transactions */}
      <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Recent Transactions</h2>
          <Link to="/admin/payments" className="text-xs text-amber-400 hover:underline">
            Full Ledger →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[600px]">
            <thead className="text-xs font-mono uppercase text-zinc-500 border-b border-white/[0.07]">
              <tr>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Client / Business</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Method</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {recentPayments.map((p) => (
                <tr key={p._id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4 font-mono text-xs text-zinc-400">{p.date}</td>
                  <td className="py-3 pr-4 font-medium text-white">
                    {p.businessName || p.clientName || "—"}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono uppercase ${
                        TYPE_BADGE[p.type] || "bg-white/10 text-zinc-300"
                      }`}
                    >
                      {String(p.type).replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-zinc-400 text-xs">{p.method}</td>
                  <td
                    className={`py-3 text-right font-mono font-bold ${
                      p.type === "commission_payout" || p.type === "refund"
                        ? "text-purple-300"
                        : "text-emerald-400"
                    }`}
                  >
                    {p.type === "commission_payout" || p.type === "refund" ? "−" : "+"}
                    {formatINR(p.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
