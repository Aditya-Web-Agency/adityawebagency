import { useState } from "react";
import { Plus, Pencil, Trash2, X, Layers, Repeat, Eye, EyeOff } from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";
import { ADDON_ICON_OPTIONS, getAddonIcon } from "../../utils/pricingHelpers";

const COLOR_SWATCHES = [
  "#f59e0b",
  "#38bdf8",
  "#10b981",
  "#22d3ee",
  "#f97316",
  "#ec4899",
  "#a855f7",
  "#ef4444",
];

const EMPTY_ADDON = {
  label: "",
  slug: "",
  kind: "once",
  price: 1500,
  note: "",
  icon: "Sparkles",
  accent: "#38bdf8",
  order: 1,
  active: true,
};

function AddonCard({ addon, onEdit, onToggleActive, onDelete }) {
  const Icon = getAddonIcon(addon.icon);
  return (
    <div
      className={`rounded-2xl bg-[#101015] border p-5 flex flex-col justify-between gap-4 transition-colors ${
        addon.active ? "border-white/[0.1]" : "border-white/[0.04] opacity-60"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                background: `${addon.accent || "#38bdf8"}18`,
                borderColor: `${addon.accent || "#38bdf8"}40`,
                color: addon.accent || "#38bdf8",
              }}
            >
              <Icon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white truncate">{addon.label}</h3>
              <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">
                slug: {addon.slug} · #{addon.order ?? 0}
              </span>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold shrink-0 ${
              addon.kind === "monthly"
                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
                : "bg-sky-500/15 text-sky-300 border border-sky-400/25"
            }`}
          >
            +{formatINR(addon.price)} {addon.kind === "monthly" ? "/mo" : "once"}
          </span>
        </div>

        {addon.note && (
          <p className="text-xs text-zinc-400 mt-3 leading-relaxed">{addon.note}</p>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-white/[0.07]">
        <button
          type="button"
          onClick={() => onToggleActive(addon)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors ${
            addon.active
              ? "bg-emerald-500/10 text-emerald-300 border-emerald-400/25 hover:bg-emerald-500/20"
              : "bg-zinc-900 text-zinc-500 border-white/10 hover:text-zinc-300"
          }`}
        >
          {addon.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {addon.active ? "Live" : "Hidden"}
        </button>

        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => onEdit(addon)}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
            title="Edit add-on"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(addon)}
            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
            title="Delete add-on"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AddonsManagerSection({ addons = [], onSaved, onError }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDON);
  const [saving, setSaving] = useState(false);

  const onceAddons = addons.filter((a) => a.kind !== "monthly");
  const monthlyAddons = addons.filter((a) => a.kind === "monthly");

  const openAdd = (kind = "once") => {
    setEditingId(null);
    setForm({
      ...EMPTY_ADDON,
      kind,
      accent: kind === "monthly" ? "#10b981" : "#38bdf8",
      price: kind === "monthly" ? 500 : 1500,
      order: addons.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (addon) => {
    setEditingId(addon._id);
    setForm({ ...EMPTY_ADDON, ...addon });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Math.max(0, Number(form.price || 0)),
        order: Number(form.order || 0),
      };
      if (editingId) {
        await apiRequest(`/addons/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        onSaved("Add-on updated across website & calculator.");
      } else {
        await apiRequest("/addons", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        onSaved("New add-on created & published live.");
      }
      setModalOpen(false);
    } catch (err) {
      onError(err?.message || "Failed to save add-on.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (addon) => {
    try {
      await apiRequest(`/addons/${addon._id}`, {
        method: "PUT",
        body: JSON.stringify({ active: !addon.active }),
      });
      onSaved(addon.active ? `"${addon.label}" hidden from public site.` : `"${addon.label}" is live.`);
    } catch (err) {
      onError(err?.message || "Could not update add-on status.");
    }
  };

  const handleDelete = async (addon) => {
    if (!window.confirm(`Delete "${addon.label}"? This removes it from the calculator and sales rate card.`)) {
      return;
    }
    try {
      await apiRequest(`/addons/${addon._id}`, { method: "DELETE" });
      onSaved(`Deleted "${addon.label}".`);
    } catch (err) {
      onError(err?.message || "Could not delete add-on.");
    }
  };

  return (
    <div className="space-y-8">
      {/* One-time build add-ons */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              One-Time Build Add-Ons ({onceAddons.length})
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Single-charge modules added during build (Server, Payment Gateway, On-Site SEO, Custom Integrations).
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAdd("once")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-black font-bold text-xs"
          >
            <Plus className="w-4 h-4" /> Add One-Time Add-On
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {onceAddons.map((addon) => (
            <AddonCard
              key={addon._id}
              addon={addon}
              onEdit={openEdit}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>

      {/* Monthly rental & recurring add-ons */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Repeat className="w-4 h-4 text-emerald-400" />
              Monthly Rental & Growth Plans ({monthlyAddons.length})
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Optional recurring monthly add-ons stacked on top of fixed maintenance (Google Profile, Instagram, SEO Care).
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAdd("monthly")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-bold text-xs"
          >
            <Plus className="w-4 h-4" /> Add Monthly Rental
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {monthlyAddons.map((addon) => (
            <AddonCard
              key={addon._id}
              addon={addon}
              onEdit={openEdit}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="w-full max-w-xl my-6 rounded-3xl bg-[#101015] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingId ? "Edit Pricing Add-On" : "Create Pricing Add-On"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Display Title *
                </label>
                <input
                  required
                  placeholder="e.g. WhatsApp Automation Bot"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Billing Type *
                </label>
                <select
                  value={form.kind}
                  onChange={(e) => setForm({ ...form, kind: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                >
                  <option value="once">One-Time Build Add-On (₹ once)</option>
                  <option value="monthly">Monthly Rental Plan (₹ / month)</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Price (₹ INR) *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Slug / ID & Sort Order
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    placeholder="auto"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="col-span-2 px-3 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs font-mono text-white"
                  />
                  <input
                    type="number"
                    placeholder="#"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    className="px-2.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white text-center"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                Explanation Note (shown to clients)
              </label>
              <textarea
                rows={2}
                placeholder="Describe clearly what the client gets..."
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1.5">
                Icon
              </label>
              <div className="grid grid-cols-8 gap-1.5">
                {ADDON_ICON_OPTIONS.map((iconName) => {
                  const IconComp = getAddonIcon(iconName);
                  const active = form.icon === iconName;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setForm({ ...form, icon: iconName })}
                      title={iconName}
                      className={`p-2 rounded-xl border flex items-center justify-center transition-colors ${
                        active
                          ? "bg-amber-400/20 border-amber-400 text-amber-300"
                          : "bg-zinc-950 border-white/10 text-zinc-400 hover:text-white"
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1.5">
                Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setForm({ ...form, accent: hex })}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      form.accent === hex ? "border-white scale-110" : "border-transparent"
                    }`}
                    style={{ background: hex }}
                  />
                ))}
                <input
                  type="text"
                  value={form.accent}
                  onChange={(e) => setForm({ ...form, accent: e.target.value })}
                  className="ml-auto w-24 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-white/10 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
              <label className="inline-flex items-center gap-2 text-xs text-zinc-200">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="accent-emerald-400"
                />
                Visible on public site & calculator
              </label>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black font-bold text-sm"
              >
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create Add-On"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
