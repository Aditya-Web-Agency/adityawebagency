import { useEffect, useState, useCallback } from "react";
import {
  UserPlus,
  KeyRound,
  Copy,
  Check,
  MessageSquare,
  ShieldCheck,
  Trash2,
  X,
  CheckCircle2,
  RefreshCw,
  Percent,
  Phone,
  Power,
  Eye,
  EyeOff,
  XCircle,
} from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";
import VerifySalesModal, { generateTempPassword } from "../../components/admin/VerifySalesModal";

const generatePassword = generateTempPassword;

export default function AdminTeam() {
  const [members, setMembers] = useState([]);
  const [pendingApps, setPendingApps] = useState([]);
  const [verifyApp, setVerifyApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  // Create sales user modal
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: generatePassword(),
    phone: "",
    commissionRate: 15,
    notes: "",
  });
  const [showCreatePw, setShowCreatePw] = useState(true);
  const [saving, setSaving] = useState(false);

  // Share credentials modal (shown right after creating OR resetting password!)
  const [shareCreds, setShareCreds] = useState(null);

  // Reset password / edit modal
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    commissionRate: 15,
    newPassword: "",
    notes: "",
  });

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [teamRes, appsRes] = await Promise.all([
        apiRequest("/team"),
        apiRequest("/inquiries?type=sales_agent").catch(() => ({ inquiries: [] })),
      ]);
      setMembers(teamRes.members || []);
      setPendingApps(
        (appsRes.inquiries || []).filter(
          (i) => i.status !== "Verified" && i.status !== "Rejected"
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const rejectApplication = async (app) => {
    if (!window.confirm(`Reject sales agent request from "${app.name}"?`)) return;
    await apiRequest(`/inquiries/${app._id}`, {
      method: "PUT",
      body: JSON.stringify({ status: "Rejected" }),
    });
    flash(`Rejected application from ${app.name}.`);
    await load();
  };

  useEffect(() => {
    load();
  }, [load]);

  const copyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      // ignore
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await apiRequest("/team/sales", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setCreateOpen(false);
      setShareCreds({
        name: res.member.name,
        email: res.member.email,
        password: form.password,
        phone: res.member.phone,
        commissionRate: res.member.commissionRate,
      });
      flash(res.message);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (m) => {
    try {
      await apiRequest(`/team/${m._id}`, {
        method: "PUT",
        body: JSON.stringify({ active: !m.active }),
      });
      flash(`${m.name} is now ${!m.active ? "Active" : "Paused"}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const openEdit = (m) => {
    setEditTarget(m);
    setEditForm({
      name: m.name,
      phone: m.phone || "",
      commissionRate: Number(m.commissionRate ?? 15),
      newPassword: "",
      notes: m.notes || "",
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: editForm.name,
        phone: editForm.phone,
        commissionRate: Number(editForm.commissionRate),
        notes: editForm.notes,
        ...(editForm.newPassword.trim() ? { newPassword: editForm.newPassword.trim() } : {}),
      };
      await apiRequest(`/team/${editTarget._id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      if (editForm.newPassword.trim()) {
        setShareCreds({
          name: editForm.name,
          email: editTarget.email,
          password: editForm.newPassword.trim(),
          phone: editForm.phone,
          commissionRate: Number(editForm.commissionRate),
        });
      }
      setEditTarget(null);
      flash("Team member updated.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`Remove salesperson account for "${m.name}" (${m.email})? Existing client records remain intact.`)) {
      return;
    }
    try {
      await apiRequest(`/team/${m._id}`, { method: "DELETE" });
      flash(`Removed ${m.name}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const salesMembers = members.filter((m) => m.role === "sales");
  const developerMembers = members.filter((m) => m.role !== "sales");

  const shareMessage = shareCreds
    ? `Aditya Web Agency — Sales Portal Login\n\nPortal Link: https://adityawebagency.in/admin/login\nName: ${shareCreds.name}\nRole: Sales Partner (${shareCreds.commissionRate}% Commission)\nEmail / ID: ${shareCreds.email}\nPassword: ${shareCreds.password}\n\nSign in to register leads, check scripts/prices & pass closed deals directly to me!`
    : "";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Team &amp; Sales Accounts</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Create Salesperson login IDs &amp; passwords, share credentials on WhatsApp, track deals passed, and manage 15% commissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm({
              name: "",
              email: "",
              password: generatePassword(),
              phone: "",
              commissionRate: 15,
              notes: "",
            });
            setError("");
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
        >
          <UserPlus className="w-4 h-4" /> Add Salesperson Account
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Pending Sales Agent Applications Queue */}
      {pendingApps.length > 0 && (
        <div className="rounded-2xl bg-purple-500/[0.06] border border-purple-400/35 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-purple-300 font-bold">
              Pending Sales Agent Verification ({pendingApps.length})
            </div>
            <span className="text-[11px] font-mono text-zinc-400">
              Submitted via /contact · 10% starting commission terms
            </span>
          </div>
          <div className="grid xl:grid-cols-2 gap-3">
            {pendingApps.map((app) => (
              <div
                key={app._id}
                className="rounded-xl bg-[#101015] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-white">{app.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 font-mono text-[10px] font-bold">
                      {app.proposedCommissionRate ?? 10}% Start
                    </span>
                  </div>
                  <div className="text-xs font-mono text-zinc-400 truncate">
                    {app.email} · {app.phone}
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {app.city} · {app.experience}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setVerifyApp(app)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Verify &amp; Create ID
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectApplication(app)}
                    className="p-2 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                    title="Reject"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sales Team List */}
      <div className="space-y-4">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
          Sales Executives ({salesMembers.length})
        </div>

        {loading ? (
          <div className="text-sm text-zinc-400 font-mono">Loading team...</div>
        ) : salesMembers.length === 0 ? (
          <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-10 text-center space-y-3">
            <p className="text-white font-semibold">No salesperson accounts created yet.</p>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Create an ID &amp; password for your outreach caller (15% commission). When he closes a deal, he sends the client &amp; requirements directly to your Developer queue.
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-amber-400 text-black font-bold text-sm"
            >
              + Create First Sales Login
            </button>
          </div>
        ) : (
          <div className="grid xl:grid-cols-2 gap-4">
            {salesMembers.map((m) => (
              <div
                key={m._id}
                className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-white">{m.name}</h2>
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                          m.active
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-red-500/20 text-red-300"
                        }`}
                      >
                        {m.active ? "Active" : "Paused"}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-mono text-[10px] font-bold">
                        <Percent className="w-2.5 h-2.5" /> {m.commissionRate}%
                      </span>
                    </div>
                    <div className="text-xs font-mono text-zinc-400 mt-1">{m.email}</div>
                    {m.phone && (
                      <div className="inline-flex items-center gap-1 text-xs font-mono text-zinc-400 mt-0.5">
                        <Phone className="w-3 h-3 text-emerald-400" /> {m.phone}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleActive(m)}
                      title={m.active ? "Pause Login" : "Activate Login"}
                      className={`p-2 rounded-lg transition-colors ${
                        m.active
                          ? "text-emerald-400 hover:bg-emerald-500/10"
                          : "text-zinc-500 hover:text-emerald-400 hover:bg-white/5"
                      }`}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      title="Edit or Reset Password"
                      className="p-2 rounded-lg text-zinc-400 hover:text-amber-300 hover:bg-white/5"
                    >
                      <KeyRound className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      title="Delete Account"
                      className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Live Scoreboard */}
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.06]">
                    <div className="text-[10px] font-mono text-zinc-500 uppercase">Leads</div>
                    <div className="font-bold text-white mt-0.5">{m.stats.totalLeads}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.06]">
                    <div className="text-[10px] font-mono text-zinc-500 uppercase">Deals</div>
                    <div className="font-bold text-emerald-400 mt-0.5">{m.stats.passedDeals}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.06]">
                    <div className="text-[10px] font-mono text-zinc-500 uppercase">Booked</div>
                    <div className="font-bold text-amber-300 mt-0.5">
                      {formatINR(m.stats.bookedRevenue)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-purple-500/[0.06] border border-purple-400/20">
                    <div className="text-[10px] font-mono text-purple-300 uppercase">Due Comm.</div>
                    <div className="font-bold text-purple-200 mt-0.5">
                      {formatINR(m.stats.commissionPending)}
                    </div>
                  </div>
                </div>

                {m.notes && <p className="text-xs text-zinc-400">{m.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Developer Accounts Section */}
      <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-3">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-amber-400">
          <ShieldCheck className="w-4 h-4" /> Developer / Owner Accounts ({developerMembers.length})
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {developerMembers.map((d) => (
            <div
              key={d._id}
              className="p-3.5 rounded-xl bg-black/50 border border-white/[0.06] flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-bold text-white">{d.name}</div>
                <div className="text-xs font-mono text-zinc-400">{d.email}</div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 font-mono text-[10px] font-bold uppercase">
                Developer
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Create Sales Account Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-3xl bg-[#101015] border border-white/15 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-lg font-bold text-white">Create Salesperson Account</h3>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Full Name *</label>
                <input
                  required
                  placeholder="e.g. Rohan Mandal"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">Login Email / ID *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. rohan@adityawebagency.in"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-zinc-400">Password (min 6 chars) *</label>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, password: generatePassword() })}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400 hover:underline"
                  >
                    <RefreshCw className="w-3 h-3" /> Generate
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showCreatePw ? "text" : "password"}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatePw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  >
                    {showCreatePw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">WhatsApp Phone</label>
                  <input
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-purple-300 block mb-1">Commission %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.commissionRate}
                    onChange={(e) => setForm({ ...form, commissionRate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-purple-400/35 text-sm text-white font-mono font-bold"
                  />
                </div>
              </div>

              <input
                placeholder="Notes (optional, e.g. Midnapore market caller)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
            >
              {saving ? "Creating..." : "Create Account & Share Login"}
            </button>
          </form>
        </div>
      )}

      {/* Edit / Reset Password Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setEditTarget(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleUpdate}
            className="w-full max-w-md rounded-3xl bg-[#101015] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-lg font-bold text-white">Update Salesperson</h3>
              <button type="button" onClick={() => setEditTarget(null)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                required
                placeholder="Full Name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Phone"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Commission %"
                  value={editForm.commissionRate}
                  onChange={(e) => setEditForm({ ...editForm, commissionRate: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-purple-400/35 text-sm text-white font-mono"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-amber-300">Reset Password (leave blank to keep)</label>
                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, newPassword: generatePassword() })}
                    className="text-[11px] font-mono text-amber-400 hover:underline"
                  >
                    Generate New
                  </button>
                </div>
                <input
                  type="text"
                  minLength={6}
                  placeholder="Optional new password"
                  value={editForm.newPassword}
                  onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {/* Share Credentials Card Modal */}
      {shareCreds && (
        <div
          className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setShareCreds(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#0e0e14] border border-emerald-400/40 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-emerald-400">
                Share Login With {shareCreds.name}
              </span>
              <button type="button" onClick={() => setShareCreds(null)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>

            <div className="rounded-2xl bg-black/60 border border-white/10 p-4 space-y-2 text-xs font-mono">
              <div>
                <span className="text-zinc-500">URL: </span>
                <span className="text-amber-300">https://adityawebagency.in/admin/login</span>
              </div>
              <div>
                <span className="text-zinc-500">ID / Email: </span>
                <span className="text-white select-all">{shareCreds.email}</span>
              </div>
              <div>
                <span className="text-zinc-500">Password: </span>
                <span className="text-emerald-300 font-bold select-all">{shareCreds.password}</span>
              </div>
              <div>
                <span className="text-zinc-500">Commission: </span>
                <span className="text-purple-300">{shareCreds.commissionRate}%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => copyText("share-creds", shareMessage)}
                className="py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                {copiedKey === "share-creds" ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copiedKey === "share-creds" ? "Copied!" : "Copy Details"}
              </button>
              <a
                href={`https://wa.me/${String(shareCreds.phone || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                  shareMessage
                )}`}
                target="_blank"
                rel="noreferrer"
                className="py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4" /> Send WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
      <VerifySalesModal
        application={verifyApp}
        onClose={() => setVerifyApp(null)}
        onVerified={(res) => {
          flash(res.message);
          load();
        }}
      />
    </div>
  );
}
