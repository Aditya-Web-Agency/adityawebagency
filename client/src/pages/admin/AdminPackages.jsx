import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Package,
  Layers,
  Sliders,
  Eye,
  EyeOff,
  Star,
} from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";
import { useSiteData } from "../../context/SiteDataContext";
import AddonsManagerSection from "../../components/admin/AddonsManagerSection";
import BaseRatesSection from "../../components/admin/BaseRatesSection";

const PKG_SWATCHES = ["#f59e0b", "#38bdf8", "#10b981", "#a855f7", "#ec4899", "#ef4444"];

const EMPTY_PKG = {
  name: "",
  tierLabel: "Standard",
  startingPrice: 6500,
  priceSuffix: "",
  monthlyMaintenance: 199,
  deliveryEstimate: "7 Days",
  idealFor: "",
  description: "",
  features: "",
  notIncluded: "",
  accentColor: "#f59e0b",
  popular: false,
  active: true,
  order: 0,
};

export default function AdminPackages() {
  const { refresh: refreshPublicSite } = useSiteData();
  const [tab, setTab] = useState("packages");
  const [packages, setPackages] = useState([]);
  const [addons, setAddons] = useState([]);
  const [settings, setSettings] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PKG);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const load = useCallback(async () => {
    try {
      const [pkgRes, addonRes, settingsRes] = await Promise.all([
        apiRequest("/packages?all=true"),
        apiRequest("/addons?all=true"),
        apiRequest("/settings"),
      ]);
      setPackages(pkgRes.packages || []);
      setAddons(addonRes.addons || []);
      setSettings(settingsRes.settings || {});
    } catch (err) {
      setErrorMsg(err?.message || "Failed to load pricing configuration.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg) => {
    setErrorMsg("");
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const flashError = (msg) => {
    setErrorMsg(msg || "Action failed.");
    setTimeout(() => setErrorMsg(""), 4500);
  };

  const handleChildSaved = async (msg) => {
    flash(msg);
    await load();
    refreshPublicSite();
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_PKG,
      startingPrice: Number(settings?.startingPrice ?? 6500),
      monthlyMaintenance: Number(settings?.defaultMonthlyMaintenance ?? 199),
      order: packages.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      ...EMPTY_PKG,
      ...p,
      features: (p.features || []).join("\n"),
      notIncluded: (p.notIncluded || []).join("\n"),
    });
    setModalOpen(true);
  };

  const savePackage = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        startingPrice: Math.max(0, Number(form.startingPrice || 0)),
        monthlyMaintenance: Math.max(0, Number(form.monthlyMaintenance || 0)),
        order: Number(form.order || 0),
      };
      if (editingId) {
        await apiRequest(`/packages/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        flash("Package updated on live site.");
      } else {
        await apiRequest("/packages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        flash("New package added to live site.");
      }
      setModalOpen(false);
      await load();
      refreshPublicSite();
    } catch (err) {
      flashError(err?.message || "Could not save package.");
    } finally {
      setSaving(false);
    }
  };

  const quickToggle = async (pkg, field) => {
    try {
      await apiRequest(`/packages/${pkg._id}`, {
        method: "PUT",
        body: JSON.stringify({ [field]: !pkg[field] }),
      });
      flash(
        field === "popular"
          ? `"${pkg.name}" popular badge updated.`
          : `"${pkg.name}" visibility updated.`
      );
      await load();
      refreshPublicSite();
    } catch (err) {
      flashError(err?.message || "Could not toggle package.");
    }
  };

  const removePackage = async (p) => {
    if (!window.confirm(`Delete package "${p.name}"?`)) return;
    try {
      await apiRequest(`/packages/${p._id}`, { method: "DELETE" });
      flash("Package deleted.");
      await load();
      refreshPublicSite();
    } catch (err) {
      flashError(err?.message || "Could not delete package.");
    }
  };

  const livePackagesCount = packages.filter((p) => p.active).length;
  const onceAddonsCount = addons.filter((a) => a.kind !== "monthly").length;
  const monthlyAddonsCount = addons.filter((a) => a.kind === "monthly").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Pricing &amp; Rentals Studio
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Fully create, edit, reorder, hide, or delete packages, one-time add-ons, monthly rentals, base rates &amp; presets.
          </p>
        </div>
        {tab === "packages" && (
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
          >
            <Plus className="w-4 h-4" /> Add Package
          </button>
        )}
      </div>

      {/* Live summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] px-4 py-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Packages
          </div>
          <div className="text-lg font-bold text-white mt-0.5">
            {livePackagesCount} live{" "}
            <span className="text-xs font-normal text-zinc-500">/ {packages.length} total</span>
          </div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] px-4 py-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            One-Time Add-Ons
          </div>
          <div className="text-lg font-bold text-sky-300 mt-0.5">{onceAddonsCount} modules</div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] px-4 py-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Monthly Rentals
          </div>
          <div className="text-lg font-bold text-emerald-300 mt-0.5">
            {monthlyAddonsCount} plans + {(settings?.monthlyRentalPresets || []).length} quick tiers
          </div>
        </div>
        <div className="rounded-2xl bg-[#101015] border border-white/[0.08] px-4 py-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Base Anchor
          </div>
          <div className="text-lg font-bold text-amber-300 mt-0.5">
            {formatINR(settings?.startingPrice ?? 6500)}{" "}
            <span className="text-xs font-mono text-emerald-300">
              + {formatINR(settings?.defaultMonthlyMaintenance ?? 199)}/mo
            </span>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        {[
          { id: "packages", label: `Packages (${packages.length})`, icon: Package },
          { id: "addons", label: `Add-Ons & Monthly Rentals (${addons.length})`, icon: Layers },
          { id: "rates", label: "Base Rates & Presets", icon: Sliders },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                active
                  ? "bg-amber-400 text-black border-amber-400"
                  : "bg-[#101015] text-zinc-300 border-white/10 hover:text-white hover:border-white/20"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PACKAGES */}
      {tab === "packages" && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className={`rounded-2xl bg-[#101015] border p-5 flex flex-col justify-between gap-4 transition-opacity ${
                pkg.popular ? "border-amber-400/50" : "border-white/[0.08]"
              } ${!pkg.active ? "opacity-60" : ""}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: pkg.accentColor || "#f59e0b" }}
                    />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      #{pkg.order ?? 0} · {pkg.tierLabel}
                    </span>
                  </div>
                  {pkg.popular && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-bold">
                      POPULAR
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold text-white mt-2">{pkg.name}</h2>
                <div className="text-2xl font-display font-bold text-white mt-2">
                  {formatINR(pkg.startingPrice)}
                  {pkg.priceSuffix}{" "}
                  <span className="text-xs font-mono text-emerald-400 font-normal">
                    + ₹{pkg.monthlyMaintenance}/mo
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-2">{pkg.description}</p>
                {pkg.idealFor && (
                  <p className="text-[11px] font-mono text-zinc-500 mt-2">
                    Ideal: {pkg.idealFor}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/[0.07]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => quickToggle(pkg, "active")}
                    title={pkg.active ? "Hide package" : "Make live"}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono border ${
                      pkg.active
                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-400/25"
                        : "bg-zinc-900 text-zinc-500 border-white/10"
                    }`}
                  >
                    {pkg.active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {pkg.active ? "Live" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => quickToggle(pkg, "popular")}
                    title="Toggle Popular badge"
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono border ${
                      pkg.popular
                        ? "bg-amber-400/15 text-amber-300 border-amber-400/30"
                        : "bg-zinc-900 text-zinc-500 border-white/10 hover:text-zinc-300"
                    }`}
                  >
                    <Star className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removePackage(pkg)}
                    className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: ADD-ONS & MONTHLY RENTALS */}
      {tab === "addons" && (
        <AddonsManagerSection
          addons={addons}
          onSaved={handleChildSaved}
          onError={flashError}
        />
      )}

      {/* TAB 3: BASE RATES & PRESETS */}
      {tab === "rates" && (
        <BaseRatesSection
          settings={settings}
          addons={addons}
          onSaved={handleChildSaved}
          onError={flashError}
        />
      )}

      {/* Package Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={savePackage}
            className="w-full max-w-xl my-6 rounded-3xl bg-[#101015] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingId ? "Edit Package" : "New Package"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Package Name *
                </label>
                <input
                  required
                  placeholder="Package Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Tier Label
                </label>
                <input
                  placeholder="e.g. Most Popular"
                  value={form.tierLabel}
                  onChange={(e) => setForm({ ...form, tierLabel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  One-Time Price (₹) *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.startingPrice}
                  onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Monthly Maintenance (₹/mo) *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.monthlyMaintenance}
                  onChange={(e) => setForm({ ...form, monthlyMaintenance: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Delivery Estimate
                </label>
                <input
                  placeholder="e.g. 7–10 Days"
                  value={form.deliveryEstimate}
                  onChange={(e) => setForm({ ...form, deliveryEstimate: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                    Price Suffix
                  </label>
                  <input
                    placeholder="e.g. +"
                    value={form.priceSuffix}
                    onChange={(e) => setForm({ ...form, priceSuffix: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                    Sort #
                  </label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  />
                </div>
              </div>
            </div>

            <input
              placeholder="Ideal For (e.g. Restaurants, gyms, clinics)..."
              value={form.idealFor}
              onChange={(e) => setForm({ ...form, idealFor: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <textarea
              rows={4}
              placeholder="Included Features (one per line)"
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="Not Included / Optional Upgrades (one per line)"
              value={form.notIncluded}
              onChange={(e) => setForm({ ...form, notIncluded: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />

            <div>
              <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1.5">
                Card Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {PKG_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setForm({ ...form, accentColor: hex })}
                    className={`w-6 h-6 rounded-full border-2 ${
                      form.accentColor === hex ? "border-white scale-110" : "border-transparent"
                    }`}
                    style={{ background: hex }}
                  />
                ))}
                <input
                  value={form.accentColor}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  className="ml-auto w-24 px-2.5 py-1 rounded-lg bg-zinc-950 border border-white/10 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
              <div className="flex items-center gap-4 text-xs text-zinc-200">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.popular}
                    onChange={(e) => setForm({ ...form, popular: e.target.checked })}
                    className="accent-amber-400"
                  />
                  Popular Badge
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="accent-emerald-400"
                  />
                  Active
                </label>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black font-bold text-sm"
              >
                {saving ? "Saving..." : "Save Package"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
