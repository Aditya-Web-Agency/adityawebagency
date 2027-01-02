import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, X, Upload, Star, CheckCircle2, ExternalLink } from "lucide-react";
import { apiRequest, uploadImageFile } from "../../services/api";
import { useSiteData } from "../../context/SiteDataContext";
import { formatAutoEstimateRange } from "../../utils/pricingHelpers";

const EMPTY_PROJECT = {
  title: "",
  clientType: "",
  category: "Food & Hospitality",
  featured: false,
  shortPitch: "",
  workDone: "",
  frameworks: "React, Tailwind CSS, GSAP",
  deliveryTime: "7 Days",
  budgetRange: "₹6,500 – ₹10,000",
  clientResponse: "",
  imagePath: "",
  liveLink: "",
  accentColor: "#f59e0b",
  order: 0,
};

export default function AdminProjects() {
  const { refresh: refreshPublicSite } = useSiteData();
  const [projects, setProjects] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [dealCalcPrice, setDealCalcPrice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const res = await apiRequest("/projects");
    setProjects(res.projects || []);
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
    setDealCalcPrice("6500");
    setForm({
      ...EMPTY_PROJECT,
      budgetRange: formatAutoEstimateRange(6500),
      order: projects.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setDealCalcPrice("");
    setForm({
      ...EMPTY_PROJECT,
      ...p,
      workDone: Array.isArray(p.workDone) ? p.workDone.join("\n") : p.workDone || "",
      frameworks: Array.isArray(p.frameworks) ? p.frameworks.join(", ") : p.frameworks || "",
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setForm((f) => ({ ...f, imagePath: url }));
      flash("Image uploaded successfully!");
    } catch (err) {
      flash(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      workDone: String(form.workDone || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      frameworks: String(form.frameworks || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (editingId) {
      await apiRequest(`/projects/${editingId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      flash("Project updated on live website!");
    } else {
      await apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      flash("New project published to live website!");
    }
    setModalOpen(false);
    await load();
    refreshPublicSite();
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete project "${p.title}" from the live website?`)) return;
    await apiRequest(`/projects/${p._id}`, { method: "DELETE" });
    flash("Project removed.");
    await load();
    refreshPublicSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Portfolio Projects CMS</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Add, upload screenshots, edit, feature, or remove projects shown on the public /works & Home pages.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((p) => (
          <div
            key={p._id}
            className="rounded-2xl bg-[#101015] border border-white/[0.08] overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] bg-zinc-900 relative overflow-hidden">
              {p.imagePath ? (
                <img src={p.imagePath} alt={p.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs font-mono">
                  No Image
                </div>
              )}
              {p.featured && (
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-black font-mono text-[10px] font-bold flex items-center gap-1">
                  <Star className="w-3 h-3 fill-black" /> Featured
                </span>
              )}
            </div>
            <div className="p-4 flex flex-col flex-1 justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-zinc-400">{p.category}</div>
                <h2 className="font-bold text-white text-base mt-0.5">{p.title}</h2>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{p.shortPitch}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/[0.07]">
                <span className="font-mono text-[11px] text-emerald-400">{p.budgetRange}</span>
                <div className="flex items-center gap-1">
                  {p.liveLink && (
                    <a
                      href={p.liveLink}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-300"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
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
            onSubmit={handleSave}
            className="w-full max-w-2xl my-6 rounded-3xl bg-[#101015] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingId ? "Edit Project" : "Publish New Project"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <input
                required
                placeholder="Project Title *"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                placeholder="Category (e.g. Food & Hospitality)"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                placeholder="Client Type (e.g. Artisan Pizzeria)"
                value={form.clientType}
                onChange={(e) => setForm({ ...form, clientType: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                placeholder="Live Website URL"
                value={form.liveLink}
                onChange={(e) => setForm({ ...form, liveLink: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <input
                placeholder="Delivery Time (e.g. 7 Days)"
                value={form.deliveryTime}
                onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <div className="sm:col-span-2 grid sm:grid-cols-2 gap-3 p-3 rounded-2xl bg-white/[0.03] border border-amber-400/25">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-amber-300 mb-1">
                    Your Deal Price (₹) · Auto -500 / +2,500
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 14000"
                    value={dealCalcPrice}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDealCalcPrice(val);
                      const est = formatAutoEstimateRange(val);
                      if (est) setForm((f) => ({ ...f, budgetRange: est }));
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-amber-400/40 text-sm font-mono font-bold text-white"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-emerald-300 mb-1">
                    Public Estimated Range (Auto-filled)
                  </label>
                  <input
                    placeholder="Auto: ₹13,500 – ₹16,500"
                    value={form.budgetRange}
                    onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-emerald-400/35 text-sm font-mono font-semibold text-emerald-300"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <input
                placeholder="Cloudinary image URL (auto-filled when you upload)"
                value={form.imagePath}
                onChange={(e) => setForm({ ...form, imagePath: e.target.value })}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-amber-400 hover:text-black text-white text-xs font-bold cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                {uploading ? "Uploading to Cloudinary..." : "Upload to Cloudinary"}
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>

            <textarea
              rows={2}
              placeholder="Short Pitch"
              value={form.shortPitch}
              onChange={(e) => setForm({ ...form, shortPitch: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <textarea
              rows={3}
              placeholder="Work Done (one bullet per line)"
              value={form.workDone}
              onChange={(e) => setForm({ ...form, workDone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <input
              placeholder="Tech Stack (comma separated: React, Tailwind CSS, GSAP)"
              value={form.frameworks}
              onChange={(e) => setForm({ ...form, frameworks: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <input
              placeholder="Client Quote / Feedback"
              value={form.clientResponse}
              onChange={(e) => setForm({ ...form, clientResponse: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="accent-amber-400"
                />
                Feature on Home Page
              </label>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm"
              >
                {editingId ? "Update Project" : "Publish Project"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
