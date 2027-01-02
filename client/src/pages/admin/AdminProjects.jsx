import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Star,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  Check,
  Users,
} from "lucide-react";
import { apiRequest, formatINR, uploadImageFile } from "../../services/api";
import { useSiteData } from "../../context/SiteDataContext";
import { formatAutoEstimateRange } from "../../utils/pricingHelpers";

const CATEGORY_OPTIONS = [
  "Food & Hospitality",
  "Booking & SaaS",
  "Healthcare & Fitness",
  "Creative & Luxury",
  "Corporate & B2B",
  "Education & Tuition",
  "Retail & E-Commerce",
  "Beauty & Salon",
  "Other / Custom",
];

const DELIVERY_OPTIONS = [
  "3 Days",
  "5 Days",
  "6 Days",
  "7 Days",
  "8 Days",
  "10 Days",
  "2 Weeks",
  "3 Weeks",
  "4 Weeks",
];

const DEFAULT_STACK_SUGGESTIONS = [
  "React",
  "Vite",
  "Tailwind CSS",
  "GSAP",
  "Framer Motion",
  "Lenis",
  "Node.js",
  "Express.js",
  "MongoDB",
  "Cloudinary",
  "Razorpay",
  "PhonePe",
  "Vercel",
  "Render",
  "Local SEO",
];

const EMPTY_PROJECT = {
  title: "",
  clientType: "",
  category: "Food & Hospitality",
  featured: false,
  shortPitch: "",
  workDone: "",
  frameworks: ["React", "Tailwind CSS", "GSAP"],
  deliveryTime: "7 Days",
  budgetRange: formatAutoEstimateRange(6500),
  clientResponse: "",
  imagePath: "",
  liveLink: "",
  accentColor: "#f59e0b",
  order: 0,
};

export default function AdminProjects() {
  const { refresh: refreshPublicSite } = useSiteData();
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [packages, setPackages] = useState([]);
  const [techTags, setTechTags] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);

  const [selectedClientId, setSelectedClientId] = useState("");
  const [dealCalcPrice, setDealCalcPrice] = useState("6500");
  const [customCategory, setCustomCategory] = useState(false);
  const [customDelivery, setCustomDelivery] = useState(false);
  const [techDropdownOpen, setTechDropdownOpen] = useState(false);
  const [customTechInput, setCustomTechInput] = useState("");

  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState("");
  const techMenuRef = useRef(null);

  const load = useCallback(async () => {
    const [projRes, tsRes, cliRes, pkgRes] = await Promise.all([
      apiRequest("/projects"),
      apiRequest("/tech-stack").catch(() => ({ techStack: [] })),
      apiRequest("/clients").catch(() => ({ clients: [] })),
      apiRequest("/packages?all=true").catch(() => ({ packages: [] })),
    ]);
    setProjects(projRes.projects || []);
    setTechTags(tsRes.techStack || []);
    setClients(cliRes.clients || []);
    setPackages(pkgRes.packages || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const closeOutside = (e) => {
      if (techMenuRef.current && !techMenuRef.current.contains(e.target)) {
        setTechDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, []);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const categoryOptions = useMemo(() => {
    const set = new Set(CATEGORY_OPTIONS);
    projects.forEach((p) => p.category && set.add(p.category));
    return Array.from(set);
  }, [projects]);

  const deliveryOptions = useMemo(() => {
    const set = new Set(DELIVERY_OPTIONS);
    projects.forEach((p) => p.deliveryTime && set.add(p.deliveryTime));
    return Array.from(set);
  }, [projects]);

  const techOptions = useMemo(() => {
    const map = new Map();
    for (const name of DEFAULT_STACK_SUGGESTIONS) {
      map.set(name, { name, color: "#38bdf8" });
    }
    for (const tag of techTags) {
      if (tag?.name) map.set(tag.name, { name: tag.name, color: tag.color || "#38bdf8" });
    }
    for (const fw of form.frameworks || []) {
      if (fw && !map.has(fw)) map.set(fw, { name: fw, color: "#f59e0b" });
    }
    return Array.from(map.values());
  }, [techTags, form.frameworks]);

  const pricePresets = useMemo(() => {
    const set = new Set([
      6500,
      8000,
      10000,
      11500,
      14000,
      14500,
      16000,
      20000,
      25000,
      ...packages.map((p) => Number(p.startingPrice || 0)).filter(Boolean),
    ]);
    return Array.from(set).sort((a, b) => a - b);
  }, [packages]);

  const applyDealPrice = (rawVal) => {
    setDealCalcPrice(rawVal);
    const est = formatAutoEstimateRange(rawVal);
    if (est) {
      setForm((f) => ({ ...f, budgetRange: est }));
    }
  };

  const handleImportClient = (clientId) => {
    setSelectedClientId(clientId);
    if (!clientId) return;
    const c = clients.find((item) => item._id === clientId);
    if (!c) return;

    const amt = Number(c.projectAmount || 0);
    if (amt > 0) {
      setDealCalcPrice(String(amt));
    }

    setForm((f) => ({
      ...f,
      title: f.title || c.businessName || c.clientName || "",
      liveLink: f.liveLink || c.liveUrl || "",
      frameworks:
        Array.isArray(c.techStack) && c.techStack.length > 0 ? c.techStack : f.frameworks,
      budgetRange: amt > 0 ? formatAutoEstimateRange(amt) : f.budgetRange,
    }));
  };

  const toggleFramework = (name) => {
    setForm((f) => {
      const curr = Array.isArray(f.frameworks) ? f.frameworks : [];
      return {
        ...f,
        frameworks: curr.includes(name)
          ? curr.filter((x) => x !== name)
          : [...curr, name],
      };
    });
  };

  const addCustomFramework = async () => {
    const clean = customTechInput.trim();
    if (!clean) return;
    if (!(form.frameworks || []).includes(clean)) {
      setForm((f) => ({ ...f, frameworks: [...(f.frameworks || []), clean] }));
    }
    try {
      const res = await apiRequest("/tech-stack", {
        method: "POST",
        body: JSON.stringify({ name: clean, category: "Other", color: "#f59e0b" }),
      });
      if (res?.tech) {
        setTechTags((prev) => [...prev, res.tech]);
      }
    } catch {
      // duplicate tag is harmless; still added to current project
    }
    setCustomTechInput("");
  };

  const openAdd = () => {
    setEditingId(null);
    setSelectedClientId("");
    setDealCalcPrice("6500");
    setCustomCategory(false);
    setCustomDelivery(false);
    setTechDropdownOpen(false);
    setForm({
      ...EMPTY_PROJECT,
      budgetRange: formatAutoEstimateRange(6500),
      order: projects.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setSelectedClientId("");
    setDealCalcPrice("");
    setCustomCategory(Boolean(p.category && !categoryOptions.includes(p.category)));
    setCustomDelivery(Boolean(p.deliveryTime && !deliveryOptions.includes(p.deliveryTime)));
    setTechDropdownOpen(false);
    const parsedFrameworks = Array.isArray(p.frameworks)
      ? p.frameworks
      : String(p.frameworks || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
    setForm({
      ...EMPTY_PROJECT,
      ...p,
      workDone: Array.isArray(p.workDone) ? p.workDone.join("\n") : p.workDone || "",
      frameworks: parsedFrameworks,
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
      frameworks: Array.isArray(form.frameworks)
        ? form.frameworks
        : String(form.frameworks || "")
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
            Add, upload screenshots, edit, feature, or remove projects shown on the public /works &amp; Home pages.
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

            {/* Optional 1-click import from Client Record */}
            {clients.length > 0 && (
              <div className="p-3 rounded-2xl bg-sky-500/[0.06] border border-sky-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-sky-300 shrink-0">
                  <Users className="w-3.5 h-3.5" /> Quick-Fill From Client:
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => handleImportClient(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                >
                  <option value="">-- Optional: Select a Client to auto-fill price & stack --</option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.businessName || c.clientName} ({formatINR(c.projectAmount || 0)})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Project Title *
                </label>
                <input
                  required
                  placeholder="Project Title *"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>

              {/* Category Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-mono text-[10px] uppercase text-zinc-400">
                    Category
                  </label>
                  <button
                    type="button"
                    onClick={() => setCustomCategory((v) => !v)}
                    className="font-mono text-[10px] text-amber-400 hover:underline"
                  >
                    {customCategory ? "Use dropdown" : "+ Custom"}
                  </button>
                </div>
                {customCategory ? (
                  <input
                    placeholder="Type custom category..."
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-amber-400/40 text-sm text-white"
                  />
                ) : (
                  <select
                    value={form.category}
                    onChange={(e) => {
                      if (e.target.value === "__custom__") {
                        setCustomCategory(true);
                        return;
                      }
                      setForm({ ...form, category: e.target.value });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__custom__">+ Type Custom Category...</option>
                  </select>
                )}
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Client Type
                </label>
                <input
                  placeholder="e.g. Artisan Pizzeria, Diagnostic Lab"
                  value={form.clientType}
                  onChange={(e) => setForm({ ...form, clientType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>

              {/* Delivery Day Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-mono text-[10px] uppercase text-zinc-400">
                    Delivery Time / Days
                  </label>
                  <button
                    type="button"
                    onClick={() => setCustomDelivery((v) => !v)}
                    className="font-mono text-[10px] text-amber-400 hover:underline"
                  >
                    {customDelivery ? "Use dropdown" : "+ Custom"}
                  </button>
                </div>
                {customDelivery ? (
                  <input
                    placeholder="e.g. 12 Days"
                    value={form.deliveryTime}
                    onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-amber-400/40 text-sm text-white"
                  />
                ) : (
                  <select
                    value={form.deliveryTime}
                    onChange={(e) => {
                      if (e.target.value === "__custom__") {
                        setCustomDelivery(true);
                        return;
                      }
                      setForm({ ...form, deliveryTime: e.target.value });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                  >
                    {deliveryOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                    <option value="__custom__">+ Type Custom Days...</option>
                  </select>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase text-zinc-400 mb-1">
                  Live Website URL
                </label>
                <input
                  placeholder="https://..."
                  value={form.liveLink}
                  onChange={(e) => setForm({ ...form, liveLink: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
                />
              </div>

              {/* Price as Client + Auto -500 / +2,500 Range */}
              <div className="sm:col-span-2 p-3.5 rounded-2xl bg-white/[0.03] border border-amber-400/25 space-y-3">
                <div className="grid sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-amber-300 mb-1">
                      Quick Deal Price Pick
                    </label>
                    <select
                      value={pricePresets.includes(Number(dealCalcPrice)) ? String(dealCalcPrice) : ""}
                      onChange={(e) => e.target.value && applyDealPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-amber-400/35 text-xs font-mono text-white"
                    >
                      <option value="">Select Deal Price...</option>
                      {pricePresets.map((amt) => (
                        <option key={amt} value={amt}>
                          {formatINR(amt)} (Est: {formatAutoEstimateRange(amt)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-amber-300 mb-1">
                      Your Price (₹) · Auto -500/+2.5k
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 14000"
                      value={dealCalcPrice}
                      onChange={(e) => applyDealPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-amber-400/40 text-sm font-mono font-bold text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-emerald-300 mb-1">
                      Public Est. Range (Auto)
                    </label>
                    <input
                      placeholder="Auto: ₹13,500 – ₹16,500"
                      value={form.budgetRange}
                      onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-emerald-400/35 text-sm font-mono font-semibold text-emerald-300"
                    />
                  </div>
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

            {/* Tech Stack Multi-Select Dropdown */}
            <div className="space-y-2 relative" ref={techMenuRef}>
              <label className="block font-mono text-[10px] uppercase text-zinc-400">
                Tech Stack Used ({(form.frameworks || []).length} selected)
              </label>

              <button
                type="button"
                onClick={() => setTechDropdownOpen((v) => !v)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 hover:border-amber-400/45 flex items-center justify-between gap-2 text-left text-sm text-white"
              >
                <span className="truncate">
                  {(form.frameworks || []).length > 0
                    ? (form.frameworks || []).join(" · ")
                    : "Select tech stack from dropdown..."}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                    techDropdownOpen ? "rotate-180 text-amber-400" : ""
                  }`}
                />
              </button>

              {techDropdownOpen && (
                <div className="rounded-2xl bg-[#09090d] border border-white/15 p-3 space-y-3 shadow-2xl">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
                    {techOptions.map((tech) => {
                      const picked = (form.frameworks || []).includes(tech.name);
                      return (
                        <button
                          key={tech.name}
                          type="button"
                          onClick={() => toggleFramework(tech.name)}
                          className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs transition-colors ${
                            picked
                              ? "bg-amber-400/15 border-amber-400/60 text-amber-200 font-semibold"
                              : "bg-white/[0.03] border-white/[0.07] text-zinc-300 hover:border-white/25"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ background: tech.color }}
                            />
                            <span className="truncate">{tech.name}</span>
                          </span>
                          {picked && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-white/[0.08]">
                    <input
                      placeholder="Add custom tech (e.g. Stripe)..."
                      value={customTechInput}
                      onChange={(e) => setCustomTechInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomFramework();
                        }
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-950 border border-white/10 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={addCustomFramework}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 text-black font-bold text-xs"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              )}

              {(form.frameworks || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(form.frameworks || []).map((fw) => (
                    <span
                      key={fw}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-mono text-zinc-200"
                    >
                      {fw}
                      <button
                        type="button"
                        onClick={() => toggleFramework(fw)}
                        className="text-zinc-400 hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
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
