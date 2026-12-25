import { useState, useMemo } from "react";
import { Search, ArrowUpRight, Sparkles } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import PageTransition from "../components/animations/PageTransition";
import CinemaMasthead from "../components/animations/CinemaMasthead";
import TiltCard from "../components/animations/TiltCard";
import ProjectModal from "../components/works/ProjectModal";
import CtaBanner from "../components/home/CtaBanner";
import { useSiteData } from "../context/SiteDataContext";

export default function WorksPage() {
  const { projects, loading } = useSiteData();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const catMatch = category === "All" || p.category === category;
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.clientType || "").toLowerCase().includes(q) ||
        (p.shortPitch || "").toLowerCase().includes(q) ||
        (p.frameworks || []).some((f) => f.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
  }, [projects, category, query]);

  const portfolioSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Aditya Web Agency — Client Portfolio & Live Websites",
    url: "https://adityawebagency.in/works",
    description:
      "Live production websites built across cafes, healthcare labs, sports turfs, salons, gyms, and creative studios by Aditya Web Agency.",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: (projects || []).map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "CreativeWork",
          name: p.title,
          description: p.shortPitch,
          url: p.liveLink || "https://adityawebagency.in/works",
          image: p.imagePath || undefined,
          creator: {
            "@type": "Organization",
            name: "Aditya Web Agency",
            url: "https://adityawebagency.in/",
          },
        },
      })),
    },
  };

  return (
    <PageTransition>
      <SeoHead
        title="Portfolio & Live Works — 14+ Real Client Websites | Aditya Web Agency"
        description="Explore live client websites built by Aditya Web Agency: Powerplay Turf Booking, Medipath Laboratory, Time For Woodfire, Eccopulps, Salon 88, Biswajit Gym & more."
        path="/works"
        keywords="Aditya Web Agency portfolio, Midnapore web design projects, turf booking website India, diagnostic lab website West Bengal, cafe website portfolio, adityawebagency.in works"
        schemas={portfolioSchema}
      />

      <CinemaMasthead
        reel="REEL 03 // ARCHIVE"
        title="Selected Works &"
        accentWord="Live Builds."
        subtitle="Every project is hand-coded, mobile-tuned, and served directly from our agency CMS. Click any card for the full breakdown."
        ringText="14+ LIVE PROJECTS · REAL CLIENTS · "
      >
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  category === cat
                    ? "bg-amber-400 text-black"
                    : "bg-white/[0.04] border border-white/15 text-zinc-300 hover:border-amber-400/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title or tech..."
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/[0.04] border border-white/15 focus:border-amber-400 outline-none text-sm text-white placeholder:text-zinc-500"
            />
          </div>
        </div>
      </CinemaMasthead>

      <section className="py-16 sm:py-24 bg-[#030304]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-96 rounded-[2rem] bg-white/[0.03] animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 rounded-3xl bg-[#0d0d12] border border-white/10">
              <p className="text-white font-semibold">No matching projects found.</p>
              <button
                type="button"
                onClick={() => {
                  setCategory("All");
                  setQuery("");
                }}
                className="mt-4 px-5 py-2.5 rounded-full bg-amber-400 text-black text-sm font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filtered.map((project) => (
                <div key={project._id || project.slug}>
                  <TiltCard
                    onClick={() => setSelected(project)}
                    className="h-full cursor-pointer group rounded-2xl bg-[#101016] border border-white/10 hover:border-amber-400/50 transition-colors flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-zinc-900 overflow-hidden">
                      {project.imagePath ? (
                        <img
                          src={project.imagePath}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Sparkles className="w-10 h-10 text-amber-400/70" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c12] via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span
                          className="px-3 py-1 rounded-full text-black font-mono text-[10px] font-bold uppercase"
                          style={{ backgroundColor: project.accentColor || "#f59e0b" }}
                        >
                          {project.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="font-display text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
                            {project.title}
                          </h2>
                          <span className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-zinc-300 group-hover:bg-amber-400 group-hover:text-black shrink-0 transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </div>
                        <p className="text-xs font-mono text-zinc-400 mt-1">{project.clientType}</p>
                        <p className="text-sm text-zinc-300 leading-relaxed mt-3 line-clamp-3">
                          {project.shortPitch}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/[0.08] space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {(project.frameworks || []).slice(0, 4).map((fw) => (
                            <span
                              key={fw}
                              className="px-2.5 py-0.5 rounded-full bg-white/[0.05] text-[10px] font-mono text-zinc-300"
                            >
                              {fw}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-zinc-400">{project.budgetRange}</span>
                          <span className="text-emerald-400">{project.deliveryTime}</span>
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
      <CtaBanner />
    </PageTransition>
  );
}
