import { useEffect, useState } from "react";
import { CheckCircle2, Save, Lock } from "lucide-react";
import { apiRequest } from "../../services/api";
import { useSiteData } from "../../context/SiteDataContext";

export default function AdminSettings() {
  const { refresh: refreshPublicSite } = useSiteData();
  const [form, setForm] = useState(null);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/settings").then((res) => {
      const s = res.settings || {};
      setForm({
        ...s,
        citiesText: Array.isArray(s.cities) ? s.cities.join(", ") : "",
      });
    });
  }, []);

  const flash = (msg) => {
    setToast(msg);
    setError("");
    setTimeout(() => setToast(""), 3500);
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/settings", {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          cities: form.citiesText,
          startingPrice: Number(form.startingPrice),
          defaultMonthlyMaintenance: Number(form.defaultMonthlyMaintenance),
          defaultCommissionRate: Number(form.defaultCommissionRate),
        }),
      });
      refreshPublicSite();
      flash("Agency settings updated across the website!");
    } catch (err) {
      setError(err.message);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await apiRequest("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(pwForm),
      });
      setPwForm({ currentPassword: "", newPassword: "" });
      flash(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!form) return <div className="text-zinc-400 text-sm">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Agency Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Control global pricing defaults, announcement ribbon, contact info, and admin security.
        </p>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={saveSettings} className="rounded-2xl bg-[#101015] border border-white/[0.08] p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Agency Name</label>
            <input
              value={form.agencyName || ""}
              onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Default Commission Partner</label>
            <input
              value={form.defaultCommissionPartner || ""}
              onChange={(e) => setForm({ ...form, defaultCommissionPartner: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Starting Price (₹)</label>
            <input
              type="number"
              value={form.startingPrice ?? 6500}
              onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Default Monthly Maintenance (₹/mo)</label>
            <input
              type="number"
              value={form.defaultMonthlyMaintenance ?? 199}
              onChange={(e) => setForm({ ...form, defaultMonthlyMaintenance: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Default Commission Rate (%)</label>
            <input
              type="number"
              value={form.defaultCommissionRate ?? 15}
              onChange={(e) => setForm({ ...form, defaultCommissionRate: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Phone</label>
            <input
              value={form.phone || ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Email</label>
            <input
              value={form.email || ""}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">WhatsApp Digits (91...)</label>
            <input
              value={form.whatsapp || ""}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-emerald-400 block mb-1 font-semibold">
              Your UPI ID (for auto QR payment links)
            </label>
            <input
              value={form.upiId || ""}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              placeholder="adityaba.4403-1@oksbi"
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-emerald-400/35 text-sm text-emerald-300 font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">UPI Payee Display Name</label>
            <input
              value={form.upiPayeeName || ""}
              onChange={(e) => setForm({ ...form, upiPayeeName: e.target.value })}
              placeholder="Aditya Web Agency"
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-zinc-400 block mb-1">Top Announcement Banner Text</label>
          <input
            value={form.announcementText || ""}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-xs text-zinc-400 block mb-1">Address</label>
          <input
            value={form.address || ""}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
          />
        </div>

        <div>
          <label className="text-xs text-zinc-400 block mb-1">Service Cities (comma separated)</label>
          <input
            value={form.citiesText || ""}
            onChange={(e) => setForm({ ...form, citiesText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.07]">
          <div>
            <label className="text-xs text-pink-300 block mb-1">Instagram Profile URL</label>
            <input
              placeholder="https://www.instagram.com/adityawebagency/"
              value={form.socials?.instagram || ""}
              onChange={(e) =>
                setForm({ ...form, socials: { ...(form.socials || {}), instagram: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-blue-300 block mb-1">Facebook Page / Profile URL</label>
            <input
              placeholder="https://www.facebook.com/profile.php?id=61598142790724"
              value={form.socials?.facebook || ""}
              onChange={(e) =>
                setForm({ ...form, socials: { ...(form.socials || {}), facebook: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">LinkedIn Profile URL</label>
            <input
              placeholder="https://www.linkedin.com/in/adityawebagency/"
              value={form.socials?.linkedin || ""}
              onChange={(e) =>
                setForm({ ...form, socials: { ...(form.socials || {}), linkedin: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">GitHub URL</label>
            <input
              placeholder="https://github.com/Aditya-Web-Agency"
              value={form.socials?.github || ""}
              onChange={(e) =>
                setForm({ ...form, socials: { ...(form.socials || {}), github: e.target.value } })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
        >
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </form>

      <form onSubmit={changePassword} className="rounded-2xl bg-[#101015] border border-white/[0.08] p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-white">
          <Lock className="w-4 h-4 text-amber-400" /> Change Admin Password
        </div>
        <div className="grid sm:grid-cols-2 gap-3.5">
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
          className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white hover:text-black text-white font-bold text-sm transition-colors"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
