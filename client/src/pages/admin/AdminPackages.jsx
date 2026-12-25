import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, X, CheckCircle2 } from "lucide-react";
import { apiRequest, formatINR } from "../../services/api";
import { useSiteData } from "../../context/SiteDataContext";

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
  const [packages, setPackages] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PKG);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const res = await apiRequest("/packages?all=true");
    setPackages(res.packages || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PKG, order: packages.length + 1 });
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

  const save = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      startingPrice: Number(form.startingPrice),
      monthlyMaintenance: Number(form.monthlyMaintenance),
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
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete package "${p.name}"?`)) return;
    await apiRequest(`/packages/${p._id}`, { method: "DELETE" });
    flash("Package deleted.");
    await load();
    refreshPublicSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Pricing Packages CMS</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Control your ₹6,500+ build prices, ₹199/mo maintenance fees, and features across the entire website.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
        >
          <Plus className="w-4 h-4" /> Add Package
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {packages.map((pkg) => (
          <div
            key={pkg._id}
            className={`rounded-2xl bg-[#101015] border p-5 flex flex-col justify-between gap-4 ${
              pkg.popular ? "border-amber-400/50" : "border-white/[0.08]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {pkg.tierLabel}
                </span>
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
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-white/[0.07]">
              <span className="text-xs font-mono text-zinc-500">
                {pkg.active ? "Live" : "Hidden"} · {pkg.deliveryEstimate}
              </span>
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
                  onClick={() => remove(pkg)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={save}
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
              <input
                required
                placeholder="Package Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                placeholder="Tier Label"
                value={form.tierLabel}
                onChange={(e) => setForm({ ...form, tierLabel: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                type="number"
                required
                placeholder="Starting Price (₹)"
                value={form.startingPrice}
                onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                type="number"
                required
                placeholder="Monthly Maintenance (₹/mo)"
                value={form.monthlyMaintenance}
                onChange={(e) => setForm({ ...form, monthlyMaintenance: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                placeholder="Delivery Estimate (e.g. 7–10 Days)"
                value={form.deliveryEstimate}
                onChange={(e) => setForm({ ...form, deliveryEstimate: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                placeholder="Price Suffix (optional e.g. +)"
                value={form.priceSuffix}
                onChange={(e) => setForm({ ...form, priceSuffix: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
            </div>
            <input
              placeholder="Ideal For..."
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
              placeholder="Not Included (one per line)"
              value={form.notIncluded}
              onChange={(e) => setForm({ ...form, notIncluded: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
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
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
              >
                Save Package
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
