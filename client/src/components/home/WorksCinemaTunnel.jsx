import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { SubtitleHeader, Reveal } from "../animations/SubtitleReveal";
import ProjectModal from "../works/ProjectModal";
import { useSiteData } from "../../context/SiteDataContext";

export default function WorksCinemaTunnel() {
  const { projects } = useSiteData();
  const [selected, setSelected] = useState(null);

  const featured = projects.filter((p) => p.featured).slice(0, 6);
  const displayProjects = featured.length > 0 ? featured : projects.slice(0, 6);

  return (
    <section
      aria-label="Featured Client Projects"
      className="py-16 sm:py-24 bg-[#0b0b10] border-y border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SubtitleHeader
            eyebrow="OUR PORTFOLIO"
            title="Live Projects Built for"
            accentWord="Real Businesses."
            subtitle="Click any project card to inspect the work delivered, tech stack, timeline, and client feedback."
          />
          <Link
            to="/works"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-amber-400/50 text-sm font-semibold text-white shrink-0 transition-colors"
          >
            View All {projects.length || 14} Works
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </Link>
        </div>

        {displayProjects.length === 0 ? (
          <div className="rounded-2xl bg-[#101016] border border-white/10 p-10 text-center text-zinc-400 text-sm">
            Start the backend server (<code className="text-amber-300">npm run dev:server</code>) to load all live portfolio projects from your CMS.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProjects.map((item, idx) => (
              <Reveal key={item._id || item.slug} delay={idx * 0.06}>
                <article
                  onClick={() => setSelected(item)}
                  className="h-full cursor-pointer group rounded-2xl bg-[#101016] border border-white/[0.08] overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/50 hover:shadow-[0_20px_42px_-14px_rgba(0,0,0,0.75)] flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-zinc-900 overflow-hidden">
                    {item.imagePath ? (
                      <img
                        src={item.imagePath}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Sparkles className="w-10 h-10 text-amber-400/70" />
                      </div>
                    )}
                    <span
                      className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-black font-mono text-[10px] font-bold uppercase"
                      style={{ backgroundColor: item.accentColor || "#f59e0b" }}
                    >
                      {item.category}
                    </span>
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="font-mono text-[11px] text-zinc-400">{item.clientType}</div>
                      <h3 className="font-display text-xl font-bold text-white mt-1 group-hover:text-amber-300 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-zinc-300 leading-relaxed mt-2 line-clamp-2">
                        {item.shortPitch}
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-white/[0.07]">
                      <div className="flex flex-wrap gap-1.5">
                        {(item.frameworks || []).slice(0, 3).map((fw) => (
                          <span
                            key={fw}
                            className="px-2 py-0.5 rounded bg-white/[0.05] font-mono text-[10px] text-zinc-300"
                          >
                            {fw}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-amber-300">View Case Study →</span>
                        {item.liveLink && (
                          <a
                            href={item.liveLink}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-zinc-400 hover:text-white"
                          >
                            Live <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
