import { useState } from "react";
import { Lock, Copy, Check, CheckCircle2, Globe, MessageSquare, Percent } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../services/api";

const PITCH_SCRIPTS = [
  {
    title: "Cold Call / WhatsApp Opener (Local Business)",
    text: `Hello Sir/Ma'am! I'm reaching out from Aditya Web Agency (Midnapore). We build fast, mobile-ready websites for shops, cafes, gyms & clinics starting ₹6,500 one-time — with fixed ₹199/month complete maintenance. Would you like to see 2–3 live examples we made for local businesses? Link: https://adityawebagency.in/works`,
  },
  {
    title: "Restaurant / Cafe Pitch (₹6,500 or ₹11,500 Booking)",
    text: `Hello! We help cafes & restaurants get more direct table bookings & walk-ins on Google without paying Zomato/Swiggy commission. Hand-coded visual menu + WhatsApp website is ₹6,500 once (or ₹11,500 with full table booking system) + ₹199/mo care. Check our cafe builds: https://adityawebagency.in/works`,
  },
  {
    title: "Gym / Tuition Centre Management Pitch (₹11,500)",
    text: `Namaste Sir! We build custom digital membership card & fee/attendance tracking systems along with a modern business website at ₹11,500 one-time (Frontend ₹6,500 + Server & Admin Panel ₹5,000) and fixed ₹199/mo maintenance. Let's schedule a 5-min demo today!`,
  },
];

const SHARE_LINKS = [
  { label: "Main Agency Website", url: "https://adityawebagency.in" },
  { label: "Live Portfolio Works", url: "https://adityawebagency.in/works" },
  { label: "Exact Pricing Calculator", url: "https://adityawebagency.in/pricing" },
  { label: "Founder Credentials (IIT Roorkee & IWA)", url: "https://adityawebagency.in/about" },
];

export default function SalesProfile() {
  const { user } = useAuth();
  const [copiedKey, setCopiedKey] = useState("");
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const copyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      // ignore
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setToast("");
    setError("");
    try {
      const res = await apiRequest("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(pwForm),
      });
      setPwForm({ currentPassword: "", newPassword: "" });
      setToast(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Scripts &amp; Sales Account</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Shareable portfolio links, call/WhatsApp scripts, and your account security.
        </p>
      </div>

      {/* Identity Card */}
      <div className="rounded-2xl bg-[#101015] border border-emerald-400/25 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
            Authorized Sales Executive
          </div>
          <div className="text-xl font-bold text-white mt-0.5">{user?.name}</div>
          <div className="text-xs font-mono text-zinc-400 mt-0.5">
            ID: {user?.email} {user?.phone ? `· ${user.phone}` : ""}
          </div>
        </div>
        <div className="px-4 py-2.5 rounded-xl bg-purple-500/15 border border-purple-400/35 text-purple-200 flex items-center gap-2 font-mono text-sm font-bold">
          <Percent className="w-4 h-4 text-purple-300" />
          Commission: {user?.commissionRate ?? 15}%
        </div>
      </div>

      {/* Shareable Links */}
      <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-white text-sm">
          <Globe className="w-4 h-4 text-amber-400" /> Links to Send Prospects
        </div>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {SHARE_LINKS.map((item) => (
            <div
              key={item.url}
              className="p-3 rounded-xl bg-black/50 border border-white/[0.07] flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white">{item.label}</div>
                <div className="text-[11px] font-mono text-zinc-400 truncate">{item.url}</div>
              </div>
              <button
                type="button"
                onClick={() => copyText(item.url, item.url)}
                className="p-2 rounded-lg bg-white/[0.05] hover:bg-amber-400 hover:text-black text-zinc-300 shrink-0 transition-colors"
                title="Copy URL"
              >
                {copiedKey === item.url ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Ready-to-Use Pitch Scripts */}
      <div className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-white text-sm">
          <MessageSquare className="w-4 h-4 text-emerald-400" /> Ready Outreach Scripts
        </div>
        <div className="space-y-3">
          {PITCH_SCRIPTS.map((s) => (
            <div
              key={s.title}
              className="p-4 rounded-xl bg-black/50 border border-white/[0.07] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-amber-300">{s.title}</div>
                <button
                  type="button"
                  onClick={() => copyText(s.title, s.text)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-emerald-400 hover:text-black text-[11px] font-semibold text-zinc-200 transition-colors"
                >
                  {copiedKey === s.title ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === s.title ? "Copied" : "Copy Script"}
                </button>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Change Password */}
      <form
        onSubmit={changePassword}
        className="rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-4"
      >
        <div className="flex items-center gap-2 font-bold text-white text-sm">
          <Lock className="w-4 h-4 text-amber-400" /> Change Your Login Password
        </div>
        {toast && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
            {error}
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New Password (min 6 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-bold text-xs"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
