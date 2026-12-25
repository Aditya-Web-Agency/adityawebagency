import { Star } from "lucide-react";
import { SubtitleHeader, Reveal } from "../animations/SubtitleReveal";
import { useSiteData } from "../../context/SiteDataContext";

export default function TestimonialsPreview() {
  const { testimonials } = useSiteData();
  const visible = testimonials
    .filter((t) => t.review && t.review.trim().length > 8 && !t.review.includes("5-star verified"))
    .slice(0, 6);

  return (
    <section className="py-16 sm:py-24 bg-[#0b0b10] border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SubtitleHeader
          align="center"
          eyebrow="CLIENT REVIEWS"
          title="5.0★ Rated Across"
          accentWord="West Bengal."
          subtitle="Verified feedback from local business owners we've worked with."
          className="mb-12"
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((t, idx) => (
            <Reveal key={t._id || t.name} delay={idx * 0.05}>
              <article className="h-full rounded-2xl bg-[#101016] border border-white/[0.08] p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/40">
              <div>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: t.stars || 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="ml-2 font-mono text-[10px] uppercase text-zinc-500">
                    {t.source || "Google Review"}
                  </span>
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">“{t.review}”</p>
              </div>
              <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-400/30 flex items-center justify-center font-bold text-amber-300 text-xs shrink-0">
                  {String(t.name || "C").charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{t.name}</div>
                  {t.business && <div className="text-xs text-zinc-400">{t.business}</div>}
                </div>
              </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
