import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  Phone,
  MessageSquare,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Send,
  Copy,
  Check,
  CalendarClock,
  PhoneCall,
  IndianRupee,
  Percent,
  Sparkles,
  FileText,
  UserPlus,
} from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useSiteData } from "../../context/SiteDataContext";

const STATUS_OPTIONS = [
  "All",
  "New Lead",
  "Called",
  "Interested",
  "Demo Scheduled",
  "Proposal Sent",
  "Passed to Developer",
  "Lost",
];

const LEAD_STATUS_EDITABLE = [
  "New Lead",
  "Called",
  "Interested",
  "Demo Scheduled",
  "Proposal Sent",
  "Lost",
];

const CATEGORIES = [
  "Cafe / Restaurant",
  "Shop / Showroom",
  "Gym / Fitness",
  "Tuition / Coaching",
  "Clinic / Pathology",
  "Salon / Bridal",
  "Turf / Sports Booking",
  "Other Business",
];

const ASSET_STATUSES = [
  "To be collected after advance",
  "Logo + Photos ready on WhatsApp",
  "Needs photoshoot / design help",
  "Existing website reference only",
];

const STATUS_STYLE = {
  "New Lead": "bg-white/10 text-zinc-200 border-white/15",
  Called: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  Interested: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  "Demo Scheduled": "bg-purple-500/15 text-purple-300 border-purple-400/35",
  "Proposal Sent": "bg-indigo-500/15 text-indigo-300 border-indigo-400/35",
  "Passed to Developer": "bg-emerald-500/20 text-emerald-300 border-emerald-400/45",
  Lost: "bg-red-500/15 text-red-300 border-red-400/30",
};

const BASE_EMPTY_FORM = {
  clientName: "",
  businessName: "",
  phone: "",
  email: "",
  city: "Midnapore",
  businessCategory: "Cafe / Restaurant",
  packageName: "Frontend Website",
  selectedModules: [],
  requirements: "",
  referenceLinks: "",
  assetsReady: "To be collected after advance",
  expectedTimeline: "7–10 Days",
  dealAmount: 6500,
  advanceAmount: 0,
  monthlyFee: 199,
  gbpIncluded: false,
  paymentMethod: "UPI",
  status: "New Lead",
  followUpDate: "",
  callNotes: "",
};

export default function SalesLeads() {
  const { user } = useAuth();
  const { settings, addons } = useSiteData();
  const [params] = useSearchParams();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const baseFrontend = Number(settings.startingPrice ?? 6500);
  const fixedMaint = Number(settings.defaultMonthlyMaintenance ?? 199);
  const baseLabel = settings.baseFrontendLabel || "Frontend Website";
  const maintLabel = settings.baseMaintenanceLabel || "Fixed Care";

  const requirementModules = useMemo(() => {
    const baseId = `${baseLabel} (${formatINR(baseFrontend)})`;
    const maintId = `${maintLabel} (${formatINR(fixedMaint)}/mo)`;
    const addonMods = (addons || [])
      .filter((a) => a.active !== false)
      .map((a) => {
        const shortName = a.label.split("(")[0].trim();
        const tag =
          a.kind === "monthly" ? `(${formatINR(a.price)}/mo)` : `(+${formatINR(a.price)})`;
        return {
          id: `${shortName} ${tag}`,
          slug: a.slug || a._id,
          label: `${shortName} ${tag}`,
          price: Number(a.price || 0),
          kind: a.kind === "monthly" ? "monthly" : "once",
        };
      });
    return [
      { id: baseId, slug: "base", label: baseId, price: baseFrontend, kind: "once" },
      ...addonMods.filter((m) => m.kind === "once"),
      { id: maintId, slug: "maint", label: maintId, price: fixedMaint, kind: "monthly" },
      ...addonMods.filter((m) => m.kind === "monthly"),
    ];
  }, [addons, baseFrontend, fixedMaint, baseLabel, maintLabel]);

  const computeFromModules = useCallback(
    (modules) => {
      const picked = requirementModules.filter((m) => modules.includes(m.id));
      const once = picked
        .filter((m) => m.kind === "once")
        .reduce((s, m) => s + m.price, 0);
      const monthly = picked
        .filter((m) => m.kind === "monthly")
        .reduce((s, m) => s + m.price, 0);

      const slugs = picked.map((m) => (m.slug || "").toLowerCase());
      const hasS = slugs.includes("server");
      const hasG = slugs.includes("gateway");
      const hasSeo = slugs.includes("seo");
      let packageName = baseLabel;
      if (hasS && hasG && hasSeo) packageName = "Complete Suite + On-Site SEO";
      else if (hasS && hasG) packageName = "Server + Payment Gateway";
      else if (hasS) packageName = "Frontend + Server System";
      else if (picked.some((m) => m.slug !== "base" && m.slug !== "maint")) {
        packageName = "Custom Requirement";
      }

      const gbpIncluded = picked.some(
        (m) =>
          (m.slug || "").toLowerCase().includes("gbp") ||
          m.label.toLowerCase().includes("google")
      );

      return {
        once: once || baseFrontend,
        monthly,
        gbpIncluded,
        packageName,
      };
    },
    [requirementModules, baseFrontend, baseLabel]
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [copiedKey, setCopiedKey] = useState("");
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  // Modal mode: null | "create" | "edit" | "handoff"
  const [modalMode, setModalMode] = useState(null);
  const [editingLead, setEditingLead] = useState(null);
  const [form, setForm] = useState(BASE_EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4200);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/sales/leads");
      setLeads(res.leads || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (params.get("new") === "1") {
      setEditingLead(null);
      setForm(EMPTY_FORM);
      setModalMode("create");
    }
  }, [params]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "All" && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.clientName.toLowerCase().includes(q) ||
        (l.businessName || "").toLowerCase().includes(q) ||
        (l.phone || "").toLowerCase().includes(q) ||
        (l.city || "").toLowerCase().includes(q) ||
        (l.businessCategory || "").toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  const commRate = Number(user?.commissionRate ?? 15);
  const liveCommission = Math.round((Number(form.dealAmount || 0) * commRate) / 100);
  const today = new Date().toISOString().slice(0, 10);

  const openCreate = () => {
    const defaultIds = requirementModules
      .filter((m) => m.slug === "base" || m.slug === "maint")
      .map((m) => m.id);
    setEditingLead(null);
    setForm({
      ...BASE_EMPTY_FORM,
      packageName: baseLabel,
      selectedModules: defaultIds,
      dealAmount: baseFrontend,
      monthlyFee: fixedMaint,
    });
    setError("");
    setModalMode("create");
  };

  const openEdit = (lead, mode = "edit") => {
    const fallbackIds = requirementModules
      .filter((m) => m.slug === "base" || m.slug === "maint")
      .map((m) => m.id);
    setEditingLead(lead);
    setForm({
      clientName: lead.clientName || "",
      businessName: lead.businessName || "",
      phone: lead.phone || "",
      email: lead.email || "",
      city: lead.city || "Midnapore",
      businessCategory: lead.businessCategory || "Cafe / Restaurant",
      packageName: lead.packageName || baseLabel,
      selectedModules:
        Array.isArray(lead.selectedModules) && lead.selectedModules.length > 0
          ? lead.selectedModules
          : fallbackIds,
      requirements: lead.requirements || "",
      referenceLinks: lead.referenceLinks || "",
      assetsReady: lead.assetsReady || "To be collected after advance",
      expectedTimeline: lead.expectedTimeline || "7–10 Days",
      dealAmount: Number(lead.dealAmount ?? baseFrontend),
      advanceAmount: Number(lead.advanceAmount ?? 0),
      monthlyFee: Number(lead.monthlyFee ?? fixedMaint),
      gbpIncluded: Boolean(lead.gbpIncluded),
      paymentMethod: lead.paymentMethod || "UPI",
      status: lead.status || "New Lead",
      followUpDate: lead.followUpDate || "",
      callNotes: lead.callNotes || "",
    });
    setError("");
    setModalMode(mode);
  };

  const toggleModule = (modId) => {
    const next = form.selectedModules.includes(modId)
      ? form.selectedModules.filter((x) => x !== modId)
      : [...form.selectedModules, modId];
    const calc = computeFromModules(next);
    setForm((f) => ({
      ...f,
      selectedModules: next,
      dealAmount: calc.once,
      monthlyFee: calc.monthly,
      gbpIncluded: calc.gbpIncluded,
      packageName: calc.packageName,
    }));
  };

  const handleSaveLead = async (passImmediately = false) => {
    setSaving(true);
    setError("");
    try {
      let targetLeadId = editingLead?._id;
      if (modalMode === "create") {
        const res = await apiRequest("/sales/leads", {
          method: "POST",
          body: JSON.stringify(form),
        });
        targetLeadId = res.lead._id;
        if (!passImmediately) flash("Lead registered successfully!");
      } else if (editingLead?._id && !editingLead.convertedClientId) {
        await apiRequest(`/sales/leads/${editingLead._id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        if (!passImmediately) flash("Lead updated!");
      }

      if (passImmediately && targetLeadId) {
        const passRes = await apiRequest(`/sales/leads/${targetLeadId}/pass`, {
          method: "POST",
          body: JSON.stringify(form),
        });
        flash(passRes.message || "Deal passed to Developer queue!");
      }

      setModalMode(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const quickLogCall = async (lead) => {
    try {
      await apiRequest(`/sales/leads/${lead._id}`, {
        method: "PUT",
        body: JSON.stringify({
          incrementCall: true,
          status: lead.status === "New Lead" ? "Called" : lead.status,
        }),
      });
      flash(`Logged call #${(lead.callCount || 0) + 1} for ${lead.clientName}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteLead = async (lead) => {
    if (!window.confirm(`Remove prospect "${lead.clientName}"?`)) return;
    try {
      await apiRequest(`/sales/leads/${lead._id}`, { method: "DELETE" });
      flash("Lead removed.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const copyQuote = async (lead) => {
    const text = `Website Quotation for ${lead.businessName || lead.clientName} (Aditya Web Agency):
• Package: ${lead.packageName}
• Total Build Cost: ${formatINR(lead.dealAmount)} (one-time)
• Monthly Maintenance: ${lead.monthlyFee > 0 ? `${formatINR(lead.monthlyFee)}/month` : "None"}
${lead.requirements ? `• Scope: ${lead.requirements}` : ""}
• Portfolio: https://adityawebagency.in/works`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(lead._id);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Leads &amp; Outreach</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Register prospects with phone numbers &amp; requirements, track calls, and pass closed deals straight to Developer.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-bold text-sm"
        >
          <Plus className="w-4 h-4" /> Register Lead / Deal
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Search & Status Pills */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client name, shop, phone, city or category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#101015] border border-white/10 focus:border-emerald-400 outline-none text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? "bg-emerald-400 text-black"
                  : "bg-[#101015] border border-white/10 text-zinc-300 hover:border-emerald-400/40"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Grid */}
      {loading ? (
        <div className="text-sm font-mono text-zinc-400 py-8">Loading leads...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-12 text-center space-y-3">
          <p className="text-white font-semibold">No leads in this view yet.</p>
          <p className="text-xs text-zinc-400">
            Start registering calls or local shop visits here, and pass successful deals to Aditya.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-2 px-5 py-2.5 rounded-xl bg-emerald-400 text-black font-bold text-sm"
          >
            + Register First Lead
          </button>
        </div>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {filtered.map((lead) => {
            const isPassed = Boolean(lead.convertedClientId) || lead.status === "Passed to Developer";
            const isFollowDue =
              !isPassed && lead.status !== "Lost" && lead.followUpDate && lead.followUpDate <= today;
            const waClean = String(lead.whatsapp || lead.phone).replace(/[^0-9]/g, "");

            return (
              <div
                key={lead._id}
                className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 flex flex-col justify-between gap-4 hover:border-emerald-400/30 transition-colors"
              >
                <div className="space-y-3">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-white truncate">
                          {lead.clientName}
                        </h2>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-bold ${
                            STATUS_STYLE[lead.status] || STATUS_STYLE["New Lead"]
                          }`}
                        >
                          {lead.status}
                        </span>
                        {isFollowDue && (
                          <span className="px-2 py-0.5 rounded-full bg-red-500/20 border border-red-400/40 text-red-300 font-mono text-[10px] font-bold">
                            Follow-up Due
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-300 mt-0.5">
                        {lead.businessName || lead.clientName} ·{" "}
                        <span className="text-amber-300">{lead.businessCategory}</span> · {lead.city}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs font-mono text-zinc-400">
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <Phone className="w-3 h-3" /> {lead.phone}
                        </span>
                        {lead.followUpDate && (
                          <span className="inline-flex items-center gap-1">
                            <CalendarClock className="w-3 h-3 text-amber-400" /> {lead.followUpDate}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <PhoneCall className="w-3 h-3 text-sky-400" /> {lead.callCount || 0} calls
                        </span>
                      </div>
                    </div>

                    {!isPassed && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEdit(lead, "edit")}
                          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
                          title="Edit Lead"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteLead(lead)}
                          className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                          title="Delete Lead"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Quoted Financials & Requirements */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <div className="text-[10px] font-mono uppercase text-zinc-500">Deal Quote</div>
                      <div className="font-bold text-white mt-0.5">{formatINR(lead.dealAmount)}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <div className="text-[10px] font-mono uppercase text-zinc-500">Monthly</div>
                      <div className="font-bold text-emerald-400 mt-0.5">
                        {lead.monthlyFee > 0 ? `${formatINR(lead.monthlyFee)}/mo` : "Off"}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-purple-500/[0.07] border border-purple-400/20">
                      <div className="text-[10px] font-mono uppercase text-purple-300">
                        Your {lead.commissionRate || commRate}%
                      </div>
                      <div className="font-bold text-purple-200 mt-0.5">
                        {formatINR(lead.commissionAmount)}
                      </div>
                    </div>
                  </div>

                  {(lead.requirements || lead.callNotes) && (
                    <div className="rounded-xl bg-black/45 border border-white/[0.06] p-3 text-xs text-zinc-300 space-y-1">
                      {lead.requirements && (
                        <p className="line-clamp-2">
                          <span className="font-mono text-[10px] text-amber-400 uppercase mr-1.5">
                            Req:
                          </span>
                          {lead.requirements}
                        </p>
                      )}
                      {lead.callNotes && (
                        <p className="text-zinc-400 line-clamp-1">
                          <span className="font-mono text-[10px] text-sky-400 uppercase mr-1.5">
                            Call Note:
                          </span>
                          {lead.callNotes}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.07]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <a
                      href={`tel:${lead.phone}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-black text-xs font-semibold transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </a>
                    <a
                      href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                        `Hello ${lead.clientName}! Sharing our portfolio & pricing from Aditya Web Agency for ${
                          lead.businessName || "your business"
                        }.\nPackage: ${lead.packageName} (${formatINR(
                          lead.dealAmount
                        )})\nLive Works: https://adityawebagency.in/works`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500 hover:text-black text-xs font-semibold transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => copyQuote(lead)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] text-zinc-300 hover:text-white text-xs font-semibold"
                    >
                      {copiedKey === lead._id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      Quote
                    </button>
                    {!isPassed && (
                      <button
                        type="button"
                        onClick={() => quickLogCall(lead)}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 text-xs font-semibold"
                      >
                        +1 Call
                      </button>
                    )}
                  </div>

                  {isPassed ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {lead.handoffStatus}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openEdit(lead, "handoff")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-bold transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" /> Pass Deal → Developer
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* REGISTER / EDIT / HANDOFF DEAL MODAL */}
      {modalMode && (
        <div
          className="fixed inset-0 z-[80] bg-black/85 flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setModalMode(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl my-4 sm:my-6 rounded-3xl bg-[#0d0d13] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="h-1 w-full bg-gradient-to-r from-emerald-400 via-amber-400 to-purple-500" />

            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-white/[0.08] bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-400/15 border border-emerald-400/35 text-emerald-400 flex items-center justify-center shrink-0">
                  {modalMode === "handoff" ? <Send className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                    {modalMode === "handoff"
                      ? `Pass Closed Deal → Developer (${form.clientName})`
                      : modalMode === "edit"
                      ? "Update Prospect & Requirements"
                      : "Register New Lead / Closed Deal"}
                  </h2>
                  <p className="text-[11px] font-mono text-zinc-400">
                    Capture client contact, requirements &amp; pricing — pass to developer when closed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="w-9 h-9 rounded-full border border-white/10 text-zinc-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid lg:grid-cols-12">
              {/* Left Form Fields */}
              <div className="lg:col-span-7 p-5 sm:p-7 space-y-5 lg:border-r border-white/[0.08]">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                      Client Name *
                    </label>
                    <input
                      required
                      placeholder="e.g. Sourav Dey"
                      value={form.clientName}
                      onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 focus:border-emerald-400 outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 focus:border-emerald-400 outline-none text-sm text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                      Business / Shop Name
                    </label>
                    <input
                      placeholder="e.g. Royal Spice Cafe"
                      value={form.businessName}
                      onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 focus:border-emerald-400 outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                      City / Area
                    </label>
                    <input
                      placeholder="Midnapore"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 focus:border-emerald-400 outline-none text-sm text-white"
                    />
                  </div>
                </div>

                {/* Industry Chips */}
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                    Business Category
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setForm({ ...form, businessCategory: cat })}
                        className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                          form.businessCategory === cat
                            ? "bg-amber-400 text-black border-amber-400 font-bold"
                            : "bg-white/[0.03] border-white/10 text-zinc-300 hover:border-amber-400/50"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Modular Requirements Checkboxes */}
                <div>
                  <label className="block text-[11px] font-mono uppercase text-emerald-400 mb-1.5">
                    Select Modules Client Wants (Auto-Calculates Price)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {requirementModules.map((mod) => {
                      const active = form.selectedModules.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => toggleModule(mod.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                            active
                              ? "bg-emerald-500/20 border-emerald-400 text-emerald-200 font-semibold"
                              : "bg-black/40 border-white/10 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          {mod.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Detailed Requirements for Developer */}
                <div className="space-y-3 rounded-2xl bg-black/40 border border-white/[0.08] p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-amber-400">
                    <FileText className="w-3.5 h-3.5" /> Client Requirements Brief (Passed to Developer)
                  </div>
                  <textarea
                    rows={3}
                    placeholder="What pages, features, colors, menu/booking/membership workflow did client ask for?"
                    value={form.requirements}
                    onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101016] border border-white/10 focus:border-amber-400 outline-none text-xs text-white resize-none"
                  />
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      placeholder="Reference sites / links (optional)"
                      value={form.referenceLinks}
                      onChange={(e) => setForm({ ...form, referenceLinks: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#101016] border border-white/10 text-xs text-white"
                    />
                    <input
                      placeholder="Target timeline (e.g. 7–10 Days)"
                      value={form.expectedTimeline}
                      onChange={(e) => setForm({ ...form, expectedTimeline: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#101016] border border-white/10 text-xs text-white"
                    />
                  </div>
                  <select
                    value={form.assetsReady}
                    onChange={(e) => setForm({ ...form, assetsReady: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#101016] border border-white/10 text-xs text-zinc-200"
                  >
                    {ASSET_STATUSES.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>

                {/* Call Status & Follow-Up */}
                {modalMode !== "handoff" && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                        Lead Status
                      </label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white"
                      >
                        {LEAD_STATUS_EDITABLE.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                        Next Follow-Up Date
                      </label>
                      <input
                        type="date"
                        value={form.followUpDate}
                        onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white"
                      />
                    </div>
                    <input
                      placeholder="Quick call note (e.g. Owner busy, call Tuesday evening)"
                      value={form.callNotes}
                      onChange={(e) => setForm({ ...form, callNotes: e.target.value })}
                      className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white"
                    />
                  </div>
                )}
              </div>

              {/* Right Deal & Handoff Box */}
              <div className="lg:col-span-5 p-5 sm:p-7 bg-[#09090d] flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5" /> Deal Numbers &amp; Commission
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase text-amber-400 mb-1">
                      Agreed Deal Price (₹)
                    </label>
                    <div className="relative">
                      <IndianRupee className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min="0"
                        value={form.dealAmount}
                        onChange={(e) => setForm({ ...form, dealAmount: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-amber-500/[0.06] border border-amber-400/40 text-white font-mono font-bold text-base"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                        Advance Collected (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.advanceAmount}
                        onChange={(e) => setForm({ ...form, advanceAmount: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                        Monthly Rent (₹/mo)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.monthlyFee}
                        onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-emerald-300 font-mono text-sm"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-purple-500/[0.08] border border-purple-400/30 p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-purple-200">
                      <span className="inline-flex items-center gap-1">
                        <Percent className="w-3.5 h-3.5" /> Your Commission ({commRate}%)
                      </span>
                      <span className="font-mono text-lg font-bold text-purple-300">
                        {formatINR(liveCommission)}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Balance from client on delivery:{" "}
                      <strong className="text-white">
                        {formatINR(Math.max(0, Number(form.dealAmount || 0) - Number(form.advanceAmount || 0)))}
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Modal Action Buttons */}
                <div className="space-y-2.5 pt-3 border-t border-white/[0.08]">
                  <button
                    type="button"
                    disabled={saving || !form.clientName.trim() || !form.phone.trim()}
                    onClick={() => handleSaveLead(true)}
                    className="w-full py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-black font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    {saving ? "Sending..." : "Close Deal & Pass to Developer"}
                  </button>

                  {modalMode !== "handoff" && (
                    <button
                      type="button"
                      disabled={saving || !form.clientName.trim() || !form.phone.trim()}
                      onClick={() => handleSaveLead(false)}
                      className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white font-bold text-xs transition-colors"
                    >
                      Save Lead Only (Keep Calling)
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setModalMode(null)}
                    className="w-full py-2 text-xs text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
