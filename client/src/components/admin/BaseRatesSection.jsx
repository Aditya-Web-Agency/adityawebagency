import { useEffect, useState } from "react";
import { Plus, Trash2, Save, Sliders, Sparkles, Repeat } from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";
import { computePresetTotals } from "../../utils/pricingHelpers";

const PRESET_COLORS = ["#f59e0b", "#38bdf8", "#10b981", "#ec4899", "#a855f7", "#22d3ee"];

export default function BaseRatesSection({ settings, addons = [], onSaved, onError }) {
  const [form, setForm] = useState({
    startingPrice: 6500,
    baseFrontendLabel: "Frontend Website",
    baseFrontendNote: "",
    defaultMonthlyMaintenance: 199,
    baseMaintenanceLabel: "Fixed Monthly Care",
    baseMaintenanceNote: "",
    monthlyRentalPresets: [],
    pricingPresets: [],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setForm({
      startingPrice: Number(settings.startingPrice ?? 6500),
      baseFrontendLabel: settings.baseFrontendLabel || "Frontend Website",
      baseFrontendNote: settings.baseFrontendNote || "",
      defaultMonthlyMaintenance: Number(settings.defaultMonthlyMaintenance ?? 199),
      baseMaintenanceLabel: settings.baseMaintenanceLabel || "Fixed Monthly Care",
      baseMaintenanceNote: settings.baseMaintenanceNote || "",
      monthlyRentalPresets: Array.isArray(settings.monthlyRentalPresets)
        ? settings.monthlyRentalPresets.map((p) => ({
            label: p.label || "",
            amount: Number(p.amount ?? 0),
          }))
        : [],
      pricingPresets: Array.isArray(settings.pricingPresets)
        ? settings.pricingPresets.map((p) => ({
            title: p.title || "",
            subtitle: p.subtitle || "",
            addonSlugs: Array.isArray(p.addonSlugs) ? p.addonSlugs : [],
            accent: p.accent || "#f59e0b",
          }))
        : [],
    });
  }, [settings]);

  const addRentalPreset = () => {
    setForm((prev) => ({
      ...prev,
      monthlyRentalPresets: [...prev.monthlyRentalPresets, { label: "Custom Tier", amount: 999 }],
    }));
  };

  const updateRentalPreset = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      monthlyRentalPresets: prev.monthlyRentalPresets.map((row, i) =>
        i === idx ? { ...row, [field]: field === "amount" ? Number(val || 0) : val } : row
      ),
    }));
  };

  const removeRentalPreset = (idx) => {
    setForm((prev) => ({
      ...prev,
      monthlyRentalPresets: prev.monthlyRentalPresets.filter((_, i) => i !== idx),
    }));
  };

  const addCalcPreset = () => {
    setForm((prev) => ({
      ...prev,
      pricingPresets: [
        ...prev.pricingPresets,
        {
          title: "New Industry Bundle",
          subtitle: "Custom Configuration",
          addonSlugs: [],
          accent: "#38bdf8",
        },
      ],
    }));
  };

  const updateCalcPreset = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      pricingPresets: prev.pricingPresets.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    }));
  };

  const togglePresetSlug = (idx, slug) => {
    setForm((prev) => ({
      ...prev,
      pricingPresets: prev.pricingPresets.map((row, i) => {
        if (i !== idx) return row;
        const list = row.addonSlugs || [];
        return {
          ...row,
          addonSlugs: list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug],
        };
      }),
    }));
  };

  const removeCalcPreset = (idx) => {
    setForm((prev) => ({
      ...prev,
      pricingPresets: prev.pricingPresets.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/settings", {
        method: "PUT",
        body: JSON.stringify({
          startingPrice: Math.max(0, Number(form.startingPrice || 0)),
          baseFrontendLabel: form.baseFrontendLabel.trim() || "Frontend Website",
          baseFrontendNote: form.baseFrontendNote.trim(),
          defaultMonthlyMaintenance: Math.max(0, Number(form.defaultMonthlyMaintenance || 0)),
          baseMaintenanceLabel: form.baseMaintenanceLabel.trim() || "Fixed Monthly Care",
          baseMaintenanceNote: form.baseMaintenanceNote.trim(),
          monthlyRentalPresets: form.monthlyRentalPresets
            .filter((r) => String(r.label || "").trim())
            .map((r) => ({ label: r.label.trim(), amount: Math.max(0, Number(r.amount || 0)) })),
          pricingPresets: form.pricingPresets
            .filter((p) => String(p.title || "").trim())
            .map((p) => ({
              title: p.title.trim(),
              subtitle: String(p.subtitle || "").trim(),
              addonSlugs: Array.isArray(p.addonSlugs) ? p.addonSlugs : [],
              accent: p.accent || "#f59e0b",
            })),
        }),
      });
      onSaved("Base pricing, monthly rental tiers & presets updated live.");
    } catch (err) {
      onError(err?.message || "Failed to save base settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Base Rates */}
      <div className="rounded-3xl bg-[#101015] border border-white/[0.08] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              Base Build & Fixed Monthly Maintenance
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              These anchor the calculator, hero stats, pricing preview, contact estimator & sales pitch.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black font-bold text-xs"
          >
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save All Settings"}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/[0.08] space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
              1. Base Website Build (One-Time)
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] text-zinc-400 mb-1">Label</label>
                <input
                  value={form.baseFrontendLabel}
                  onChange={(e) => setForm({ ...form, baseFrontendLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-zinc-400 mb-1">
                  Starting Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.startingPrice}
                  onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-sm text-white font-bold"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-zinc-400 mb-1">
                Base Description
              </label>
              <textarea
                rows={2}
                value={form.baseFrontendNote}
                onChange={(e) => setForm({ ...form, baseFrontendNote: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-950/80 border border-white/[0.08] space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
              2. Fixed Monthly Maintenance (₹/mo)
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] text-zinc-400 mb-1">Label</label>
                <input
                  value={form.baseMaintenanceLabel}
                  onChange={(e) => setForm({ ...form, baseMaintenanceLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-zinc-400 mb-1">
                  Monthly Rate (₹/mo)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.defaultMonthlyMaintenance}
                  onChange={(e) => setForm({ ...form, defaultMonthlyMaintenance: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-sm text-emerald-300 font-bold"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-zinc-400 mb-1">
                Maintenance Description
              </label>
              <textarea
                rows={2}
                value={form.baseMaintenanceNote}
                onChange={(e) => setForm({ ...form, baseMaintenanceNote: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Rental Quick Tiers */}
      <div className="rounded-3xl bg-[#101015] border border-white/[0.08] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Repeat className="w-4 h-4 text-emerald-400" />
              Client Monthly Rental Quick-Pick Tiers ({form.monthlyRentalPresets.length})
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Customize the one-click monthly rental buttons shown inside the Client Manager & Sales Deals.
            </p>
          </div>
          <button
            type="button"
            onClick={addRentalPreset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/30 text-emerald-300 font-semibold text-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add Rental Tier
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {form.monthlyRentalPresets.map((tier, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 p-3 rounded-2xl bg-zinc-950 border border-white/10"
            >
              <input
                placeholder="Label (e.g. Care + Maps)"
                value={tier.label}
                onChange={(e) => updateRentalPreset(idx, "label", e.target.value)}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white"
              />
              <input
                type="number"
                min={0}
                placeholder="₹/mo"
                value={tier.amount}
                onChange={(e) => updateRentalPreset(idx, "amount", e.target.value)}
                className="w-20 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-emerald-300 text-right"
              />
              <button
                type="button"
                onClick={() => removeRentalPreset(idx)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Calculator Quick Presets */}
      <div className="rounded-3xl bg-[#101015] border border-white/[0.08] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" />
              Public Calculator Quick Presets ({form.pricingPresets.length})
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              One-click scenario buttons at the top of the Pricing Calculator — totals update automatically from your add-on prices.
            </p>
          </div>
          <button
            type="button"
            onClick={addCalcPreset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/30 text-sky-300 font-semibold text-xs"
          >
            <Plus className="w-3.5 h-3.5" /> Add Quick Preset
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {form.pricingPresets.map((preset, idx) => {
            const totals = computePresetTotals(preset, form, addons);
            return (
              <div
                key={idx}
                className="rounded-2xl bg-zinc-950 border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="grid sm:grid-cols-2 gap-2 flex-1">
                    <input
                      placeholder="Preset Title"
                      value={preset.title}
                      onChange={(e) => updateCalcPreset(idx, { title: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs font-semibold text-white"
                    />
                    <input
                      placeholder="Subtitle (e.g. Frontend + Server)"
                      value={preset.subtitle}
                      onChange={(e) => updateCalcPreset(idx, { subtitle: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-zinc-300"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCalcPreset(idx)}
                    className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <span className="block font-mono text-[10px] uppercase text-zinc-500 mb-1.5">
                    Included Add-Ons
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {addons.map((addon) => {
                      const slug = addon.slug || addon._id;
                      const picked = (preset.addonSlugs || []).includes(slug);
                      return (
                        <button
                          key={addon._id}
                          type="button"
                          onClick={() => togglePresetSlug(idx, slug)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] border transition-colors ${
                            picked
                              ? "bg-amber-400 text-black border-amber-400 font-semibold"
                              : "bg-black/40 text-zinc-400 border-white/10 hover:text-white"
                          }`}
                        >
                          {addon.label.split(" ")[0]} (+₹{addon.price})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                  <div className="flex items-center gap-1.5">
                    {PRESET_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateCalcPreset(idx, { accent: hex })}
                        className={`w-4 h-4 rounded-full border ${
                          preset.accent === hex ? "border-white scale-125" : "border-transparent"
                        }`}
                        style={{ background: hex }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-xs text-emerald-300 font-semibold">
                    Live Total: {formatINR(totals.oneTimeTotal)} once · {formatINR(totals.monthlyTotal)}/mo
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black font-bold text-sm"
          >
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Base Rates & Presets"}
          </button>
        </div>
      </div>
    </form>
  );
}
