import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  PhoneCall,
  IndianRupee,
  Percent,
  CheckCircle2,
  CalendarClock,
  ArrowRight,
  Phone,
  MessageSquare,
  Copy,
  Check,
  Briefcase,
  RefreshCw,
} from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useSiteData } from "../../context/SiteDataContext";

export default function SalesOverview() {
  const { user } = useAuth();
  const { settings, addons } = useSiteData();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const baseFrontend = Number(settings.startingPrice ?? 6500);
  const fixedMaint = Number(settings.defaultMonthlyMaintenance ?? 199);

  const rateCard = [
    {
      label: settings.baseFrontendLabel || "Frontend Website (Base)",
      price: `${formatINR(baseFrontend)} once`,
      note: settings.baseFrontendNote || "Mobile-first gallery, menu & WhatsApp",
    },
    ...(addons || [])
      .filter((a) => a.active !== false)
      .map((a) => ({
        label: a.label,
        price:
          a.kind === "monthly"
            ? `${formatINR(a.price)} / mo`
            : `+${formatINR(a.price)} once`,
        note: a.note || (a.kind === "monthly" ? "Optional monthly rental" : "One-time module"),
      })),
    {
      label: settings.baseMaintenanceLabel || "Fixed Maintenance",
      price: `${formatINR(fixedMaint)} / mo`,
      note: settings.baseMaintenanceNote || "Uptime, edits & technical care",
    },
  ];

  const quickQuoteText = `${settings.agencyName || "Aditya Web Agency"} — Pricing Summary:
${rateCard.map((item) => `• ${item.label}: ${item.price}`).join("\n")}

Portfolio: https://adityawebagency.in/works
Calculator: https://adityawebagency.in/pricing`;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/sales/overview");
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const copyRateCard = async () => {
    try {
      await navigator.clipboard.writeText(quickQuoteText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const k = data?.kpis || {};
  const dueFollowUps = data?.dueFollowUps || [];
  const recentDeals = data?.recentDeals || [];

  const cards = [
    {
      label: "Your Commission Earned",
      value: formatINR(k.commissionEarned),
      sub: `Rate: ${k.commissionRate ?? user?.commissionRate ?? 15}% · Paid ${formatINR(k.commissionPaid)}`,
      icon: Percent,
      tone: "text-purple-300 bg-purple-500/10 border-purple-400/25",
    },
    {
      label: "Pending Commission Payout",
      value: formatINR(k.commissionPending),
      sub: "Released as client payments settle",
      icon: IndianRupee,
      tone: "text-emerald-400 bg-emerald-500/10 border-emerald-400/25",
    },
    {
      label: "Active Outreach Leads",
      value: `${k.activeLeads || 0}`,
      sub: `${k.interestedLeads || 0} hot/interested · ${k.followUpsDueCount || 0} follow-ups due`,
      icon: PhoneCall,
      tone: "text-amber-400 bg-amber-500/10 border-amber-400/25",
    },
    {
      label: "Deals Passed to Developer",
      value: `${k.passedDealsCount || 0}`,
      sub: `${k.deliveredCount || 0} delivered · ${formatINR(k.totalRevenueClosed)} closed`,
      icon: Briefcase,
      tone: "text-sky-400 bg-sky-500/10 border-sky-400/25",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-400">
            Sales Executive Command Desk
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Welcome back, {user?.name?.split(" ")[0] || "Partner"}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Register leads from calls, track follow-ups, quote exact packages, and pass closed deals directly to Aditya (Developer).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            to="/sales/leads?new=1"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-bold"
          >
            + Register Lead / Close Deal
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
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
              <div className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white">
                {c.value}
              </div>
              <div className="mt-1 text-xs text-zinc-400">{c.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Follow-Ups Queue + Live Rate Card */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Due Follow-ups */}
        <div className="lg:col-span-7 rounded-2xl bg-[#101015] border border-white/[0.08] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-bold text-white">Follow-Ups Due Now</h2>
            </div>
            <Link
              to="/sales/leads"
              className="text-xs text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              All Leads <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {dueFollowUps.length === 0 ? (
            <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-6 text-center text-sm text-zinc-400">
              No overdue follow-ups today! Add prospects in{" "}
              <Link to="/sales/leads" className="text-emerald-400 underline">
                Leads &amp; Outreach
              </Link>{" "}
              with a follow-up date so they pop up here.
            </div>
          ) : (
            <div className="space-y-2.5">
              {dueFollowUps.map((lead) => (
                <div
                  key={lead._id}
                  className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07] flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-white">{lead.clientName}</span>
                      <span className="text-xs text-zinc-400">· {lead.businessName}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px]">
                        Due {lead.followUpDate}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400 mt-1 truncate">
                      {lead.packageName} ({formatINR(lead.dealAmount)}) · {lead.callNotes || lead.requirements || "Call prospect"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`tel:${lead.phone}`}
                      className="p-2 rounded-lg bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-black transition-colors"
                      title="Call Client"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`https://wa.me/${String(lead.whatsapp || lead.phone).replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                        `Hello ${lead.clientName}! Following up from Aditya Web Agency regarding the ${lead.packageName} website for ${lead.businessName || "your business"}. Portfolio: https://adityawebagency.in/works`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500 hover:text-black transition-colors"
                      title="WhatsApp Follow-Up"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recent Passed Deals Progress */}
          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white">Recent Passed Deals Status</h3>
              <Link to="/sales/deals" className="text-xs text-amber-300 hover:underline">
                View All →
              </Link>
            </div>
            {recentDeals.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No deals passed to developer yet. When you close a client, click &quot;Pass Deal → Developer&quot;.
              </p>
            ) : (
              <div className="space-y-2">
                {recentDeals.slice(0, 4).map((d) => (
                  <div
                    key={d._id}
                    className="p-3 rounded-xl bg-black/40 border border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">{d.clientName}</div>
                      <div className="text-[11px] text-zinc-400">
                        {d.packageName} · Deal {formatINR(d.projectAmount)} · Your Comm. {formatINR(d.commissionAmount)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                          d.projectStatus === "Delivered"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : d.handoffStatus === "Pending Acceptance"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-sky-500/20 text-sky-300"
                        }`}
                      >
                        {d.projectStatus === "Delivered"
                          ? "Delivered ✓"
                          : d.handoffStatus === "Pending Acceptance"
                          ? "Sent to Dev"
                          : d.projectStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Quick Call Rate Card */}
        <div className="lg:col-span-5 rounded-2xl bg-[#101015] border border-white/[0.08] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-white">Live Pitch Rate Card</h2>
                <p className="text-[11px] text-zinc-400">Exact figures to quote on calls</p>
              </div>
              <button
                type="button"
                onClick={copyRateCard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-amber-400 hover:text-black text-xs font-semibold text-zinc-200 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Copy Quote"}
              </button>
            </div>

            <div className="space-y-2">
              {rateCard.map((item) => (
                <div
                  key={item.label}
                  className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{item.label}</div>
                    <div className="text-[11px] text-zinc-400">{item.note}</div>
                  </div>
                  <span className="font-mono text-xs font-bold text-amber-300 whitespace-nowrap">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/[0.08] flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Quote frontend + optional add-ons cleanly; pass all requirements to Developer on deal close.
          </div>
        </div>
      </div>
    </div>
  );
}
