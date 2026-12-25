import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, CheckCircle2, Star } from "lucide-react";
import { apiRequest } from "../../services/api";
import { useSiteData } from "../../context/SiteDataContext";

export default function AdminContent() {
  const { refresh: refreshPublicSite } = useSiteData();
  const [tab, setTab] = useState("services");
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [techStack, setTechStack] = useState([]);
  const [toast, setToast] = useState("");

  // Quick-add forms
  const [newSvc, setNewSvc] = useState({
    title: "",
    subtitle: "",
    description: "",
    startingPrice: "From ₹6,500",
    deliverables: "",
  });
  const [newRev, setNewRev] = useState({ name: "", business: "", stars: 5, review: "" });
  const [newFaq, setNewFaq] = useState({ question: "", answer: "", category: "Pricing" });
  const [newTech, setNewTech] = useState({ name: "", category: "Tools" });

  const load = useCallback(async () => {
    const [s, t, f, ts] = await Promise.all([
      apiRequest("/services?all=true"),
      apiRequest("/testimonials"),
      apiRequest("/faqs?all=true"),
      apiRequest("/tech-stack"),
    ]);
    setServices(s.services || []);
    setTestimonials(t.testimonials || []);
    setFaqs(f.faqs || []);
    setTechStack(ts.techStack || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
    refreshPublicSite();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Site Content & Tech Tags</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Full control over Services, Testimonials, FAQs, and permanent Tech Stack checkboxes.
        </p>
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        {[
          { id: "services", label: `Services (${services.length})` },
          { id: "testimonials", label: `Reviews (${testimonials.length})` },
          { id: "faqs", label: `FAQs (${faqs.length})` },
          { id: "tech", label: `Tech Stack Tags (${techStack.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === t.id ? "bg-amber-400 text-black" : "bg-white/[0.05] text-zinc-300 hover:bg-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "services" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiRequest("/services", { method: "POST", body: JSON.stringify(newSvc) });
              setNewSvc({ title: "", subtitle: "", description: "", startingPrice: "From ₹6,500", deliverables: "" });
              await load();
              flash("Service added to website!");
            }}
            className="lg:col-span-5 rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-white">Add New Service</h2>
            <input required placeholder="Title" value={newSvc.title} onChange={(e) => setNewSvc({ ...newSvc, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <input placeholder="Subtitle" value={newSvc.subtitle} onChange={(e) => setNewSvc({ ...newSvc, subtitle: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <input placeholder="Starting Price Label (e.g. From ₹1,500/mo)" value={newSvc.startingPrice} onChange={(e) => setNewSvc({ ...newSvc, startingPrice: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <textarea rows={2} placeholder="Description" value={newSvc.description} onChange={(e) => setNewSvc({ ...newSvc, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <textarea rows={3} placeholder="Deliverables (one per line)" value={newSvc.deliverables} onChange={(e) => setNewSvc({ ...newSvc, deliverables: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-400 text-black font-bold text-sm flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Publish Service
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {services.map((s) => (
              <div key={s._id} className="rounded-2xl bg-[#101015] border border-white/[0.08] p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-white">{s.number} · {s.title}</div>
                  <div className="text-xs text-amber-400">{s.startingPrice}</div>
                  <p className="text-xs text-zinc-400 mt-1">{s.description}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete "${s.title}"?`)) return;
                    await apiRequest(`/services/${s._id}`, { method: "DELETE" });
                    await load();
                    flash("Service deleted.");
                  }}
                  className="p-2 text-zinc-500 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "testimonials" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiRequest("/testimonials", { method: "POST", body: JSON.stringify(newRev) });
              setNewRev({ name: "", business: "", stars: 5, review: "" });
              await load();
              flash("Review added!");
            }}
            className="lg:col-span-5 rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-white">Add Client Review</h2>
            <input required placeholder="Reviewer Name" value={newRev.name} onChange={(e) => setNewRev({ ...newRev, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <input placeholder="Business Name" value={newRev.business} onChange={(e) => setNewRev({ ...newRev, business: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <select value={newRev.stars} onChange={(e) => setNewRev({ ...newRev, stars: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
            </select>
            <textarea required rows={3} placeholder="Review text" value={newRev.review} onChange={(e) => setNewRev({ ...newRev, review: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-400 text-black font-bold text-sm">
              + Publish Review
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {testimonials.map((t) => (
              <div key={t._id} className="rounded-2xl bg-[#101015] border border-white/[0.08] p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{t.name}</span>
                    <span className="inline-flex items-center text-amber-400 text-xs gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400" /> {t.stars}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{t.review}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/testimonials/${t._id}`, { method: "DELETE" });
                    await load();
                    flash("Review deleted.");
                  }}
                  className="p-2 text-zinc-500 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "faqs" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiRequest("/faqs", { method: "POST", body: JSON.stringify(newFaq) });
              setNewFaq({ question: "", answer: "", category: "Pricing" });
              await load();
              flash("FAQ added!");
            }}
            className="lg:col-span-5 rounded-2xl bg-[#101015] border border-white/[0.08] p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-white">Add FAQ</h2>
            <input required placeholder="Question" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <textarea required rows={3} placeholder="Answer" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-400 text-black font-bold text-sm">
              + Publish FAQ
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {faqs.map((f) => (
              <div key={f._id} className="rounded-2xl bg-[#101015] border border-white/[0.08] p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-white text-sm">{f.question}</div>
                  <p className="text-xs text-zinc-400 mt-1">{f.answer}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/faqs/${f._id}`, { method: "DELETE" });
                    await load();
                    flash("FAQ removed.");
                  }}
                  className="p-2 text-zinc-500 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "tech" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newTech.name.trim()) return;
              await apiRequest("/tech-stack", { method: "POST", body: JSON.stringify(newTech) });
              setNewTech({ name: "", category: "Tools" });
              await load();
              flash("Tech stack tag added permanently!");
            }}
            className="flex flex-wrap gap-3 rounded-2xl bg-[#101015] border border-white/[0.08] p-4"
          >
            <input
              required
              placeholder="New permanent tag (e.g. Cloudflare, AWS, Next.js)"
              value={newTech.name}
              onChange={(e) => setNewTech({ ...newTech, name: e.target.value })}
              className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            />
            <select
              value={newTech.category}
              onChange={(e) => setNewTech({ ...newTech, category: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-sm text-white"
            >
              {["Frontend", "Backend", "Database", "Hosting", "Media", "Payment", "Marketing", "Tools"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-amber-400 text-black font-bold text-sm">
              + Add Permanent Tag
            </button>
          </form>

          <div className="flex flex-wrap gap-2.5">
            {techStack.map((t) => (
              <span
                key={t._id}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#101015] border border-white/10 text-xs font-mono text-zinc-200"
              >
                {t.name}
                <span className="text-[10px] text-zinc-500">({t.category})</span>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/tech-stack/${t._id}`, { method: "DELETE" });
                    await load();
                    flash("Tag removed.");
                  }}
                  className="text-zinc-500 hover:text-red-400"
                  aria-label={`Delete ${t.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
