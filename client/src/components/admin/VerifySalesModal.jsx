import { useState, useEffect } from "react";
import {
  X,
  RefreshCw,
  ShieldCheck,
  Copy,
  Check,
  MessageSquare,
  Percent,
} from "lucide-react";
import { apiRequest } from "../../services/api";

export function generateTempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#";
  let out = "";
  for (let i = 0; i < 10; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default function VerifySalesModal({ application, onClose, onVerified }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: generateTempPassword(),
    commissionRate: 10,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [createdCreds, setCreatedCreds] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!application) return;
    setForm({
      name: application.name || "",
      email: application.email || "",
      phone: application.phone || "",
      password: generateTempPassword(),
      commissionRate: Number(application.proposedCommissionRate ?? 10),
    });
    setError("");
    setCreatedCreds(null);
  }, [application]);

  if (!application) return null;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await apiRequest(`/inquiries/${application._id}/approve-sales`, {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
          commissionRate: Number(form.commissionRate),
        }),
      });
      setCreatedCreds({
        name: res.member.name,
        email: res.member.email,
        password: form.password,
        phone: res.member.phone,
        commissionRate: res.member.commissionRate,
      });
      onVerified?.(res);
    } catch (err) {
      setError(err?.message || "Verification failed.");
    } finally {
      setSaving(false);
    }
  };

  const waShareText = createdCreds
    ? `Aditya Web Agency — Verified Sales Partner Login\n\nCongratulations ${createdCreds.name}! Your Sales Agent account is verified.\n\nPortal URL: https://adityawebagency.in/admin/login\nEmail / ID: ${createdCreds.email}\nPassword: ${createdCreds.password}\nStarting Commission: ${createdCreds.commissionRate}% on deal locked\nPayout Terms: Commission is paid after project delivery & first client payment received.\n\nLog in to view scripts, live pricing & pass closed deals directly to me!`
    : "";

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(waShareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#101015] border border-purple-400/40 p-6 space-y-4 shadow-2xl"
      >
        {createdCreds ? (
          <>
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="font-mono text-xs uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Sales Agent Verified
              </span>
              <button type="button" onClick={onClose}>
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
                <span className="text-white select-all">{createdCreds.email}</span>
              </div>
              <div>
                <span className="text-zinc-500">Password: </span>
                <span className="text-emerald-300 font-bold select-all">
                  {createdCreds.password}
                </span>
              </div>
              <div>
                <span className="text-zinc-500">Commission: </span>
                <span className="text-purple-300">{createdCreds.commissionRate}%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={copyShare}
                className="py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied!" : "Copy Login"}
              </button>
              <a
                href={`https://wa.me/${String(createdCreds.phone || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                  waShareText
                )}`}
                target="_blank"
                rel="noreferrer"
                className="py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4" /> Send on WhatsApp
              </a>
            </div>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-300" />
                Verify &amp; Approve Sales Agent
              </h3>
              <button type="button" onClick={onClose}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>

            <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 text-xs text-zinc-300 space-y-1">
              <div>
                <span className="text-zinc-500">City / Area:</span> {application.city || "—"} ·{" "}
                <span className="text-zinc-500">Background:</span> {application.experience || "—"}
              </div>
              {application.upiId && (
                <div className="font-mono text-emerald-300">UPI: {application.upiId}</div>
              )}
              {application.message && (
                <div className="text-zinc-400 italic">“{application.message}”</div>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-xs">
                {error}
              </div>
            )}

            <div className="space-y-3">
              <input
                required
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="Portal Login Email *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="WhatsApp Phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white font-mono"
                />
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.commissionRate}
                    onChange={(e) => setForm({ ...form, commissionRate: e.target.value })}
                    className="w-full px-3.5 py-2.5 pr-8 rounded-xl bg-zinc-950 border border-purple-400/40 text-sm text-purple-200 font-mono font-bold"
                  />
                  <Percent className="w-3.5 h-3.5 text-purple-300 absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-zinc-400">
                    Assigned Portal Password *
                  </label>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, password: generateTempPassword() })}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400 hover:underline"
                  >
                    <RefreshCw className="w-3 h-3" /> Generate
                  </button>
                </div>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-emerald-300 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-black font-bold text-sm"
            >
              {saving ? "Creating Portal ID..." : "Verify & Create Sales Login"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
