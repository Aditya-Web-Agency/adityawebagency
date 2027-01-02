import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  Copy,
  Check,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  CalendarClock,
  Percent,
  KeyRound,
  QrCode,
  Phone,
  MapPin,
  UserPlus,
  User,
  Briefcase,
  IndianRupee,
  Mail,
  Lock,
  ShieldCheck,
  Sparkles,
  FileText,
} from "lucide-react";
import { motion } from "framer-motion";
import { apiRequest, formatINR } from "../../services/api";
import { formatAutoEstimateRange } from "../../utils/pricingHelpers";
import UpiCollectModal from "../../components/admin/UpiCollectModal";

const PROJECT_TYPES = [
  "Frontend Website",
  "Frontend + Server System",
  "Server + Payment Gateway",
  "Complete Suite + On-Site SEO",
  "Gym / Membership System",
  "Tuition Centre Management",
  "Restaurant / Turf Booking",
  "Custom Build",
];

const METHOD_OPTS = ["UPI", "PhonePe", "Bank Transfer", "Cash", "Razorpay", "Other"];

const EMPTY_FORM = {
  clientName: "",
  phone: "",
  projectTitle: "",
  packageName: "Frontend Website",
  projectAmount: 6500,
  projectPaid: 0,
  delivered: false,
  accessEmail: "",
  accessPassword: "",
  commissionRate: 15,
  commissionEnabled: true,
  commissionPartner: "Sales Partner",
  monthlyFee: 199,
  gbpIncluded: false,
  requirementsSummary: "",
};

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const [packages, setPackages] = useState([]);
  const [salesReps, setSalesReps] = useState([]);
  const [upiSettings, setUpiSettings] = useState({
    upiId: "adityaba.4403-1@oksbi",
    upiPayeeName: "Aditya Web Agency",
  });
  const [agencySettings, setAgencySettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("All"); // All | Delivered | In Progress | Pending | GBP
  const [revealedIds, setRevealedIds] = useState({});
  const [copiedKey, setCopiedKey] = useState("");
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  // Simplified Add/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [showFormPw, setShowFormPw] = useState(false);

  // UPI QR Modal
  const [qrModal, setQrModal] = useState(null); // { client, kind, amount }

  // Pay commission quick modal
  const [commModal, setCommModal] = useState(null);
  const [commForm, setCommForm] = useState({
    amount: 0,
    method: "UPI",
    date: new Date().toISOString().slice(0, 10),
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, pRes, sRes, tRes] = await Promise.all([
        apiRequest("/clients"),
        apiRequest("/packages?all=true"),
        apiRequest("/settings"),
        apiRequest("/team").catch(() => ({ members: [] })),
      ]);
      setClients(cRes.clients || []);
      setPackages(pRes.packages || []);
      setSalesReps((tRes?.members || []).filter((m) => m.role === "sales"));
      if (sRes?.settings) {
        setAgencySettings(sRes.settings);
        setUpiSettings({
          upiId: sRes.settings.upiId || "adityaba.4403-1@oksbi",
          upiPayeeName:
            sRes.settings.upiPayeeName || sRes.settings.agencyName || "Aditya Web Agency",
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const typeOptions = useMemo(() => {
    const names = new Set([...packages.map((p) => p.name), ...PROJECT_TYPES]);
    return Array.from(names);
  }, [packages]);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const q = search.trim().toLowerCase();
      const qOk =
        !q ||
        c.clientName.toLowerCase().includes(q) ||
        (c.projectTitle || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (c.accessEmail || "").toLowerCase().includes(q);
      if (!qOk) return false;
      if (filterMode === "Delivered") return c.projectStatus === "Delivered";
      if (filterMode === "In Progress") return c.projectStatus !== "Delivered";
      if (filterMode === "Pending") return c.projectPending > 0;
      if (filterMode === "GBP") return Boolean(c.gbpIncluded);
      return true;
    });
  }, [clients, search, filterMode]);

  const copyValue = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text || "");
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      // ignore
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      clientName: c.clientName || "",
      phone: c.phone || "",
      projectTitle: c.projectTitle || "",
      packageName: c.packageName || "Frontend Website",
      projectAmount: Number(c.projectAmount ?? 0),
      projectPaid: Number(c.projectPaid ?? 0),
      delivered: c.projectStatus === "Delivered",
      accessEmail: c.accessEmail || "",
      accessPassword: c.accessPassword || "",
      commissionRate: Number(c.commissionRate ?? 15),
      commissionEnabled: Boolean(c.commissionEnabled),
      commissionPartner: c.commissionPartner || "Sales Partner",
      monthlyFee: c.maintenanceActive ? Number(c.monthlyFee ?? 199) : 0,
      gbpIncluded: Boolean(c.gbpIncluded),
      requirementsSummary: c.requirementsSummary || "",
    });
    setError("");
    setModalOpen(true);
  };

  const liveCommission = useMemo(() => {
    const rate = Number(form.commissionRate || 0);
    if (!form.commissionEnabled || rate <= 0) return 0;
    return Math.round((Number(form.projectAmount || 0) * rate) / 100);
  }, [form.projectAmount, form.commissionRate, form.commissionEnabled]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const rent = Math.max(0, Number(form.monthlyFee || 0));
    const rate = Math.max(0, Number(form.commissionRate || 0));
    const payload = {
      clientName: form.clientName.trim(),
      businessName: form.clientName.trim(),
      phone: form.phone.trim(),
      whatsapp: String(form.phone || "").replace(/[^0-9]/g, ""),
      projectTitle: form.projectTitle.trim(),
      packageName: form.packageName,
      projectAmount: Math.max(0, Number(form.projectAmount || 0)),
      projectPaid: Math.max(0, Number(form.projectPaid || 0)),
      projectStatus: form.delivered ? "Delivered" : "In Progress",
      accessEmail: form.accessEmail.trim(),
      accessPassword: form.accessPassword,
      commissionEnabled: Boolean(form.commissionEnabled && rate > 0),
      commissionType: "percent",
      commissionRate: rate,
      commissionPartner: form.commissionPartner || "Sales Partner",
      maintenanceActive: rent > 0,
      monthlyFee: rent,
      gbpIncluded: Boolean(form.gbpIncluded),
      requirementsSummary: form.requirementsSummary.trim(),
      recordInitialPayment: !editingId && Number(form.projectPaid || 0) > 0,
    };

    try {
      if (editingId) {
        await apiRequest(`/clients/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        flash("Client updated.");
      } else {
        await apiRequest("/clients", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        flash("New client added!");
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleDeliveredQuick = async (c) => {
    const nextDelivered = c.projectStatus !== "Delivered";
    try {
      await apiRequest(`/clients/${c._id}`, {
        method: "PUT",
        body: JSON.stringify({
          projectStatus: nextDelivered ? "Delivered" : "In Progress",
        }),
      });
      flash(`${c.clientName} marked ${nextDelivered ? "Delivered" : "In Progress"}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete "${c.clientName}"?`)) return;
    try {
      await apiRequest(`/clients/${c._id}`, { method: "DELETE" });
      flash(`Deleted ${c.clientName}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const submitCommission = async (e) => {
    e.preventDefault();
    if (!commModal) return;
    try {
      const res = await apiRequest(`/clients/${commModal._id}/pay-commission`, {
        method: "POST",
        body: JSON.stringify({
          amount: Number(commForm.amount),
          method: commForm.method,
          date: commForm.date,
          partnerName: commModal.commissionPartner || "Sales Partner",
        }),
      });
      flash(res.message);
      setCommModal(null);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Clients</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Client details, deal price, Google login, commission, monthly rent &amp; GBP status.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Client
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

      {/* Search & Simple Filter Pills */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, phone, project or Gmail..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#101015] border border-white/10 focus:border-amber-400 outline-none text-sm text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", "Delivered", "In Progress", "Pending", "GBP"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                filterMode === mode
                  ? "bg-amber-400 text-black"
                  : "bg-[#101015] border border-white/10 text-zinc-300 hover:border-amber-400/40"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Compact Client Cards */}
      {loading ? (
        <div className="text-zinc-400 font-mono text-sm py-10">Loading clients...</div>
      ) : filteredClients.length === 0 ? (
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-12 text-center">
          <p className="text-white font-semibold">No clients found.</p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-4 px-5 py-2.5 rounded-xl bg-amber-400 text-black font-bold text-sm"
          >
            Add First Client
          </button>
        </div>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {filteredClients.map((c) => {
            const revealed = Boolean(revealedIds[c._id]);
            const isDelivered = c.projectStatus === "Delivered";
            return (
              <div
                key={c._id}
                className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 flex flex-col justify-between gap-4 hover:border-amber-400/30 transition-colors"
              >
                <div className="space-y-3">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-white truncate">
                          {c.clientName}
                        </h2>
                        <span className="px-2 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-mono text-zinc-300">
                          {c.packageName || "Website"}
                        </span>
                        {c.gbpIncluded && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/15 border border-orange-400/30 text-orange-300 text-[10px] font-semibold">
                            <MapPin className="w-3 h-3" /> GBP
                          </span>
                        )}
                        {c.salesUserName && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-semibold">
                            Closed by {c.salesUserName}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-zinc-300 mt-1">{c.projectTitle}</p>
                      {c.phone && (
                        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 mt-1">
                          <Phone className="w-3 h-3 text-emerald-400" />
                          {c.phone}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Single Delivered Toggle Badge */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleDeliveredQuick(c)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                        isDelivered
                          ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                          : "bg-amber-500/15 border-amber-400/40 text-amber-300"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isDelivered ? "Delivered" : "In Progress (Click to Deliver)"}
                    </button>
                    {c.handoffStatus === "Pending Acceptance" && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 font-mono text-[10px] font-bold">
                        New from Sales
                      </span>
                    )}
                  </div>

                  {/* Sales Handoff Requirements Brief */}
                  {c.requirementsSummary && (
                    <div className="rounded-xl bg-black/50 border border-white/[0.07] p-3 text-xs text-zinc-300 space-y-1">
                      <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-400">
                        <FileText className="w-3 h-3" /> Client Requirements
                        {c.targetDeadline ? ` · Target: ${c.targetDeadline}` : ""}
                      </div>
                      <p className="whitespace-pre-line text-[11.5px] text-zinc-300 leading-relaxed max-h-28 overflow-y-auto">
                        {c.requirementsSummary}
                      </p>
                    </div>
                  )}

                  {/* Google Account Email & Password */}
                  {(c.accessEmail || c.accessPassword) && (
                    <div className="rounded-xl bg-zinc-950 border border-white/[0.07] p-3 grid sm:grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.03]">
                        <span className="truncate text-zinc-200 font-mono flex items-center gap-1.5">
                          <KeyRound className="w-3 h-3 text-amber-400 shrink-0" />
                          {c.accessEmail || "—"}
                        </span>
                        {c.accessEmail && (
                          <button
                            type="button"
                            onClick={() => copyValue(`${c._id}-e`, c.accessEmail)}
                            className="text-zinc-400 hover:text-amber-300 shrink-0"
                            title="Copy email"
                          >
                            {copiedKey === `${c._id}-e` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.03]">
                        <span className="truncate text-zinc-200 font-mono">
                          {revealed ? c.accessPassword || "—" : c.accessPassword ? "••••••••••" : "—"}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((p) => ({ ...p, [c._id]: !p[c._id] }))
                            }
                            className="text-zinc-400 hover:text-white"
                            title="Show/Hide"
                          >
                            {revealed ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {c.accessPassword && (
                            <button
                              type="button"
                              onClick={() => copyValue(`${c._id}-p`, c.accessPassword)}
                              className="text-zinc-400 hover:text-amber-300"
                              title="Copy password"
                            >
                              {copiedKey === `${c._id}-p` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3 Clean Money Boxes */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <div className="text-[10px] font-mono uppercase text-zinc-500">Deal</div>
                      <div className="text-sm font-bold text-white mt-0.5">
                        {formatINR(c.projectAmount)}
                      </div>
                      <div
                        className={`text-[10px] font-semibold mt-0.5 ${
                          c.projectPending > 0 ? "text-orange-400" : "text-emerald-400"
                        }`}
                      >
                        {c.projectPending > 0
                          ? `Due ${formatINR(c.projectPending)}`
                          : "Paid ✓"}
                      </div>
                      {Number(c.projectAmount) > 0 && (
                        <div className="text-[9.5px] font-mono text-zinc-400 mt-0.5">
                          Est: {formatAutoEstimateRange(c.projectAmount)}
                        </div>
                      )}
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <div className="text-[10px] font-mono uppercase text-zinc-500">Rent</div>
                      <div className="text-sm font-bold text-emerald-400 mt-0.5">
                        {c.maintenanceActive ? `${formatINR(c.monthlyFee)}/mo` : "Off"}
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        {c.gbpIncluded ? "GBP: Yes" : "GBP: No"}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <div className="text-[10px] font-mono uppercase text-zinc-500">Comm.</div>
                      <div className="text-sm font-bold text-purple-300 mt-0.5">
                        {c.commissionEnabled ? formatINR(c.commissionAmount) : "—"}
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        {c.commissionEnabled ? `${c.commissionRate}%` : "Off"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.07]">
                  <button
                    type="button"
                    onClick={() =>
                      setQrModal({
                        client: c,
                        kind: "project",
                        amount: c.projectPending > 0 ? c.projectPending : c.projectAmount,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-colors"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    Collect Payment
                  </button>

                  {c.maintenanceActive && (
                    <button
                      type="button"
                      onClick={() =>
                        setQrModal({
                          client: c,
                          kind: "maintenance",
                          amount: c.monthlyFee || 199,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/35 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      Rent QR ({formatINR(c.monthlyFee)})
                    </button>
                  )}

                  {c.commissionEnabled && c.commissionPending > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCommModal(c);
                        setCommForm({
                          amount: c.commissionPending,
                          method: "UPI",
                          date: new Date().toISOString().slice(0, 10),
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-purple-500/15 border border-purple-400/35 hover:bg-purple-500/25 text-purple-300 text-xs font-bold"
                    >
                      <Percent className="w-3.5 h-3.5" />
                      Pay Comm. ({formatINR(c.commissionPending)})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* REDESIGNED STUDIO COCKPIT: ADD / EDIT CLIENT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/85 flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="w-full max-w-4xl my-4 sm:my-6 rounded-3xl bg-[#0d0d13] border border-white/15 shadow-[0_30px_100px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-amber-400 via-emerald-400 to-purple-500" />

            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-white/[0.08] bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-400/35 text-amber-400 flex items-center justify-center shrink-0">
                  {editingId ? <Pencil className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
                    {editingId ? "Edit Client Deal" : "Close & Add New Client"}
                  </h2>
                  <p className="text-[11px] font-mono text-zinc-400">
                    Fast entry · Live 15% commission &amp; net profit preview
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white hover:border-white/30 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2-Column Body */}
            <div className="grid lg:grid-cols-12">
              {/* LEFT: Clean Icon Inputs & 1-Tap Pills */}
              <div className="lg:col-span-7 p-5 sm:p-7 space-y-5 lg:border-r border-white/[0.08]">
                {/* Client & Phone */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                      Client Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        required
                        placeholder="e.g. Rahul Das"
                        value={form.clientName}
                        onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 focus:border-amber-400 outline-none text-sm text-white transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                      WhatsApp Number *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs font-mono text-emerald-400 font-bold">
                        +91
                      </span>
                      <input
                        required
                        placeholder="9876543210"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full pl-11 pr-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 focus:border-emerald-400 outline-none text-sm text-white font-mono transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Project short title */}
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                    Project (in short) *
                  </label>
                  <div className="relative">
                    <Briefcase className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      placeholder="e.g. Cafe Menu Website / Gym Card System"
                      value={form.projectTitle}
                      onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 focus:border-amber-400 outline-none text-sm text-white transition-colors"
                    />
                  </div>
                </div>

                {/* Clickable Project Type Chips */}
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-2">
                    Type of Project
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {typeOptions.map((opt) => {
                      const active = form.packageName === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setForm({ ...form, packageName: opt })}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            active
                              ? "bg-amber-400 text-black border-amber-400 font-bold shadow-[0_0_16px_rgba(245,158,11,0.3)]"
                              : "bg-white/[0.03] text-zinc-300 border-white/10 hover:border-amber-400/50 hover:text-white"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Deal Price + Quick Pills & Paid */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-amber-400">
                      Deal Price (₹) *
                    </label>
                    <div className="relative">
                      <IndianRupee className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min="0"
                        required
                        value={form.projectAmount}
                        onChange={(e) => setForm({ ...form, projectAmount: e.target.value })}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-amber-500/[0.06] border border-amber-400/45 focus:border-amber-400 outline-none text-base text-white font-mono font-bold"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {Array.from(
                        new Set([
                          Number(agencySettings?.startingPrice ?? 6500),
                          ...packages.map((p) => Number(p.startingPrice || 0)).filter(Boolean),
                          8000,
                          10000,
                        ])
                      )
                        .sort((a, b) => a - b)
                        .slice(0, 6)
                        .map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setForm({ ...form, projectAmount: amt })}
                            className={`px-2 py-0.5 rounded-md font-mono text-[10px] border transition-colors ${
                              Number(form.projectAmount) === amt
                                ? "bg-amber-400 text-black border-amber-400 font-bold"
                                : "bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white"
                            }`}
                          >
                            {formatINR(amt)}
                          </button>
                        ))}
                    </div>
                    {Number(form.projectAmount) > 0 && (
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-mono text-emerald-300">
                        <span>Est (-500/+2,500): {formatAutoEstimateRange(form.projectAmount)}</span>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue("est-range", formatAutoEstimateRange(form.projectAmount))
                          }
                          className="text-zinc-300 hover:text-white shrink-0"
                          title="Copy estimated price range"
                        >
                          {copiedKey === "est-range" ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                      Paid So Far (₹)
                    </label>
                    <div className="relative">
                      <IndianRupee className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min="0"
                        value={form.projectPaid}
                        onChange={(e) => setForm({ ...form, projectPaid: e.target.value })}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 focus:border-emerald-400 outline-none text-base text-white font-mono"
                      />
                    </div>
                    <div className="flex gap-1">
                      {[
                        { label: "₹0", val: 0 },
                        { label: "50%", val: Math.round(Number(form.projectAmount || 0) / 2) },
                        { label: "Full", val: Number(form.projectAmount || 0) },
                      ].map((q) => (
                        <button
                          key={q.label}
                          type="button"
                          onClick={() => setForm({ ...form, projectPaid: q.val })}
                          className="flex-1 py-0.5 rounded-md bg-white/[0.04] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 font-mono text-[10px] text-zinc-300 hover:text-emerald-300 transition-colors"
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Commission + Rent */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-purple-300">
                      Commission (%)
                    </label>
                    <div className="relative">
                      <Percent className="w-3.5 h-3.5 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={form.commissionRate}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            commissionRate: e.target.value,
                            commissionEnabled: Number(e.target.value) > 0,
                          })
                        }
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-purple-500/[0.06] border border-purple-400/35 focus:border-purple-400 outline-none text-sm text-white font-mono font-bold"
                      />
                    </div>
                    <div className="flex gap-1">
                      {[0, 10, 15, 20].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() =>
                            setForm({ ...form, commissionRate: r, commissionEnabled: r > 0 })
                          }
                          className={`flex-1 py-0.5 rounded-md font-mono text-[10px] border transition-colors ${
                            Number(form.commissionRate) === r
                              ? "bg-purple-400 text-black border-purple-400 font-bold"
                              : "bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white"
                          }`}
                        >
                          {r}%
                        </button>
                      ))}
                    </div>
                    {salesReps.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {salesReps.map((rep) => (
                          <button
                            key={rep._id}
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                commissionPartner: rep.name,
                                commissionRate: Number(rep.commissionRate ?? 15),
                                commissionEnabled: true,
                              })
                            }
                            className={`px-2 py-0.5 rounded-md text-[10px] font-mono border ${
                              form.commissionPartner === rep.name
                                ? "bg-purple-500/25 border-purple-400 text-purple-200 font-bold"
                                : "bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white"
                            }`}
                          >
                            {rep.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                      Monthly Rent (₹/mo)
                    </label>
                    <div className="relative">
                      <CalendarClock className="w-3.5 h-3.5 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min="0"
                        value={form.monthlyFee}
                        onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-emerald-500/[0.06] border border-emerald-400/35 focus:border-emerald-400 outline-none text-sm text-white font-mono font-bold"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(Array.isArray(agencySettings?.monthlyRentalPresets) &&
                      agencySettings.monthlyRentalPresets.length > 0
                        ? agencySettings.monthlyRentalPresets
                        : [
                            { label: "Off", amount: 0 },
                            { label: "Care", amount: Number(agencySettings?.defaultMonthlyMaintenance ?? 199) },
                            { label: "Care + Maps", amount: 699 },
                            { label: "Full Growth", amount: 1699 },
                          ]
                      ).map((r, i) => {
                        const val = Number(r.amount ?? r.val ?? 0);
                        return (
                          <button
                            key={`${r.label}-${val}-${i}`}
                            type="button"
                            onClick={() => setForm({ ...form, monthlyFee: val })}
                            className={`flex-1 min-w-[54px] py-0.5 px-1.5 rounded-md font-mono text-[10px] border transition-colors ${
                              Number(form.monthlyFee) === val
                                ? "bg-emerald-400 text-black border-emerald-400 font-bold"
                                : "bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white"
                            }`}
                          >
                            {val === 0 ? r.label || "Off" : `₹${val}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Google Account Vault */}
                <div className="rounded-2xl bg-black/50 border border-amber-400/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-amber-400">
                      <KeyRound className="w-3.5 h-3.5" /> Google Account Vault
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                      <ShieldCheck className="w-3 h-3" /> AES-256
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Gmail ID"
                        value={form.accessEmail}
                        onChange={(e) => setForm({ ...form, accessEmail: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#101016] border border-white/10 focus:border-amber-400 outline-none text-xs text-white font-mono"
                      />
                    </div>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showFormPw ? "text" : "password"}
                        placeholder="Google Password"
                        value={form.accessPassword}
                        onChange={(e) => setForm({ ...form, accessPassword: e.target.value })}
                        className="w-full pl-9 pr-9 py-2 rounded-xl bg-[#101016] border border-white/10 focus:border-amber-400 outline-none text-xs text-white font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowFormPw((s) => !s)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      >
                        {showFormPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Client Requirements / Build Notes */}
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                    Client Requirements / Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Optional features, menu/booking requirements, pages or deadlines..."
                    value={form.requirementsSummary}
                    onChange={(e) => setForm({ ...form, requirementsSummary: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 focus:border-amber-400 outline-none text-xs text-white resize-none"
                  />
                </div>

                {/* Sleek Pill Toggle Switches */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, delivered: !form.delivered })}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                      form.delivered
                        ? "bg-emerald-500/12 border-emerald-400/50"
                        : "bg-white/[0.02] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="text-left">
                      <div className="text-sm font-bold text-white">Delivered</div>
                      <div className="text-[10px] font-mono text-zinc-400">
                        {form.delivered ? "Project live & done" : "Currently in progress"}
                      </div>
                    </div>
                    <span
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                        form.delivered ? "bg-emerald-400 justify-end" : "bg-zinc-700 justify-start"
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, gbpIncluded: !form.gbpIncluded })}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                      form.gbpIncluded
                        ? "bg-orange-500/12 border-orange-400/50"
                        : "bg-white/[0.02] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="text-left">
                      <div className="text-sm font-bold text-white">GBP Included</div>
                      <div className="text-[10px] font-mono text-zinc-400">
                        {form.gbpIncluded ? "Google Profile managed" : "Not included"}
                      </div>
                    </div>
                    <span
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                        form.gbpIncluded ? "bg-orange-400 justify-end" : "bg-zinc-700 justify-start"
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow" />
                    </span>
                  </button>
                </div>
              </div>

              {/* RIGHT: LIVE DEAL SUMMARY RECEIPT */}
              <div className="lg:col-span-5 p-5 sm:p-7 bg-[#09090d] flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-amber-400">
                    <Sparkles className="w-3.5 h-3.5" /> Live Deal Card
                  </div>

                  {/* Preview Header */}
                  <div className="rounded-2xl bg-gradient-to-br from-amber-500/12 via-[#12121a] to-emerald-500/8 border border-white/10 p-4 flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400 text-black font-display font-black text-lg flex items-center justify-center shrink-0">
                      {(form.clientName || "C")
                        .trim()
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-white truncate">
                        {form.clientName || "Client Name"}
                      </div>
                      <div className="text-xs text-zinc-400 truncate">
                        {form.projectTitle || "Project title preview"}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[9px] text-zinc-200">
                          {form.packageName}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold ${
                            form.delivered
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {form.delivered ? "Delivered" : "In Progress"}
                        </span>
                        {form.gbpIncluded && (
                          <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 font-mono text-[9px] font-bold">
                            GBP
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Big Deal Total & Paid Bar */}
                  <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-mono uppercase text-zinc-400">Deal Value</span>
                      <motion.span
                        key={Number(form.projectAmount || 0)}
                        initial={{ y: -4, opacity: 0.5 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="font-display text-3xl font-bold text-white"
                      >
                        {formatINR(form.projectAmount)}
                      </motion.span>
                    </div>

                    {/* Progress bar */}
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                        style={{
                          width: `${
                            Number(form.projectAmount) > 0
                              ? Math.min(
                                  100,
                                  Math.round(
                                    (Number(form.projectPaid || 0) / Number(form.projectAmount)) *
                                      100
                                  )
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-emerald-400">
                        Paid {formatINR(form.projectPaid)}
                      </span>
                      <span className="text-orange-400">
                        Due{" "}
                        {formatINR(
                          Math.max(0, Number(form.projectAmount || 0) - Number(form.projectPaid || 0))
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Financial Split Receipt */}
                  <div className="space-y-2.5 text-sm border-t border-white/[0.08] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">
                        Partner Commission ({Number(form.commissionRate || 0)}%)
                      </span>
                      <span className="font-mono font-bold text-purple-300">
                        − {formatINR(liveCommission)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-zinc-200 font-semibold">Your Net Profit</span>
                      <span className="font-mono font-bold text-lg text-amber-400">
                        {formatINR(Math.max(0, Number(form.projectAmount || 0) - liveCommission))}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.08]">
                      <span className="text-zinc-400">Monthly Recurring Rent</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {Number(form.monthlyFee || 0) > 0
                          ? `${formatINR(form.monthlyFee)}/mo`
                          : "Off"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-display font-bold text-sm transition-all shadow-[0_10px_30px_rgba(245,158,11,0.28)] disabled:opacity-60"
                  >
                    {saving ? "Saving..." : editingId ? "Save Changes" : "Save Client & Close Deal"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="w-full py-2.5 rounded-2xl border border-white/10 hover:border-white/25 text-zinc-400 hover:text-white text-xs font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </motion.form>
        </div>
      )}

      {/* Pay Commission Modal */}
      {commModal && (
        <div
          className="fixed inset-0 z-[85] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setCommModal(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={submitCommission}
            className="w-full max-w-sm rounded-3xl bg-[#101015] border border-white/15 p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-white">Pay Commission</h3>
            <p className="text-xs text-zinc-400">{commModal.clientName}</p>
            <input
              type="number"
              required
              min="1"
              value={commForm.amount}
              onChange={(e) => setCommForm({ ...commForm, amount: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white font-mono text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={commForm.method}
                onChange={(e) => setCommForm({ ...commForm, method: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs"
              >
                {METHOD_OPTS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={commForm.date}
                onChange={(e) => setCommForm({ ...commForm, date: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-white text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-black font-bold text-sm"
            >
              Record Payout
            </button>
          </form>
        </div>
      )}

      {/* Ultra-HD UPI QR & Direct WhatsApp Chat Modal */}
      <UpiCollectModal
        open={Boolean(qrModal)}
        onClose={() => setQrModal(null)}
        client={qrModal?.client}
        kind={qrModal?.kind || "project"}
        initialAmount={qrModal?.amount}
        upiId={upiSettings.upiId}
        payeeName={upiSettings.upiPayeeName}
        onCollected={async (msg) => {
          flash(msg);
          await loadAll();
        }}
      />
    </div>
  );
}
