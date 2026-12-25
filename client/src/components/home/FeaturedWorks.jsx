import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { SubtitleHeader } from "../animations/SubtitleReveal";
import { FilmFrame } from "../animations/FilmFrame";
import ProjectModal from "../works/ProjectModal";
import { useSiteData } from "../../context/SiteDataContext";

export default function FeaturedWorks() {
  const { projects } = useSiteData();
  const [selected, setSelected] = useState(null);

  const featured = projects.filter((p) => p.featured).slice(0, 6);
  const displayList = featured.length > 0 ? featured : projects.slice(0, 6);

  return (
    <section className="py-20 sm:py-28 bg-[#0b0b0f] border-y border-white/[0.06] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <SubtitleHeader
            eyebrow="SCENE 03 // SELECTED REELS"
            title="Real Projects Built for"
            accentWord="Real Businesses."
            subtitle="Every project is live, mobile-responsive, and managed straight from our agency server. Click any card to inspect the work done and tech stack."
          />
          <Link
            to="/works"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-amber-400/50 text-sm font-semibold text-white shrink-0 transition-colors"
          >
            View All {projects.length || 14} Projects
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {displayList.map((project, idx) => (
            <article
              key={project._id || project.slug}
              onClick={() => setSelected(project)}
              data-cursor="OPEN"
              className="group cursor-pointer rounded-3xl bg-[#111116] border border-white/[0.08] overflow-hidden hover:border-amber-400/40 transition-all duration-300 flex flex-col"
            >
              <FilmFrame delay={idx * 0.06} className="relative aspect-[16/10] bg-zinc-900 rounded-none">
                {project.imagePath ? (
                  <img
                    src={project.imagePath}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center"
                    style={{
                      background: `radial-gradient(circle at center, ${project.accentColor || "#f59e0b"}30, #111116)`,
                    }}
                  >
                    <Sparkles className="w-10 h-10 text-amber-400/70" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111116] via-transparent to-transparent opacity-80" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full subtitle-glass font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  {project.category}
                </span>
              </FilmFrame>

              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
                      {project.title}
                    </h3>
                    <span className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-zinc-400 group-hover:bg-amber-400 group-hover:text-black group-hover:border-amber-400 shrink-0 transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="text-xs font-mono text-zinc-400 mt-1">
                    {project.clientType}
                  </p>
                  <p className="text-sm text-zinc-300 leading-relaxed mt-3 line-clamp-3">
                    {project.shortPitch}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex flex-wrap gap-1.5">
                    {(project.frameworks || []).slice(0, 3).map((fw) => (
                      <span
                        key={fw}
                        className="px-2.5 py-0.5 rounded-full bg-white/[0.05] text-[11px] font-mono text-zinc-300"
                      >
                        {fw}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400">
                    {project.deliveryTime}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
