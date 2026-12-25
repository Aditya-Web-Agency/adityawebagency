import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Check, Plus, Minus } from "lucide-react";
import { SubtitleHeader } from "../animations/SubtitleReveal";
import { useSiteData } from "../../context/SiteDataContext";

export default function ServicesPreview() {
  const { services } = useSiteData();
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="py-16 sm:py-24 bg-[#070709]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SubtitleHeader
            eyebrow="OUR SERVICES"
            title="Full-Stack Craft,"
            accentWord="Clearly Explained."
            subtitle="Click any service below to see exact deliverables and transparent pricing."
          />
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-amber-400 text-xs font-mono uppercase tracking-wider text-white shrink-0 transition-colors"
          >
            Full Services Guide <ArrowUpRight className="w-4 h-4 text-amber-400" />
          </Link>
        </div>

        <div className="border-t border-white/[0.1]">
          {services.map((service, idx) => {
            const isOpen = openIdx === idx;
            const accent = service.accentColor || "#f59e0b";
            return (
              <div
                key={service._id || service.slug}
                className="border-b border-white/[0.1]"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full py-5 sm:py-6 px-2 flex items-center justify-between gap-4 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                    <span
                      className="font-mono text-sm font-bold shrink-0"
                      style={{ color: isOpen ? accent : "#71717a" }}
                    >
                      {service.number || `0${idx + 1}`}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-white">
                        {service.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                        {service.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                    <span
                      className="hidden sm:inline-block font-mono text-xs font-bold"
                      style={{ color: accent }}
                    >
                      {service.startingPrice}
                    </span>
                    <span
                      className="w-9 h-9 rounded-full border flex items-center justify-center transition-colors"
                      style={{
                        borderColor: isOpen ? accent : "rgba(255,255,255,0.16)",
                        backgroundColor: isOpen ? accent : "transparent",
                        color: isOpen ? "#000" : "#fff",
                      }}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-2 pb-7 pt-1 grid md:grid-cols-12 gap-6 items-start sm:pl-14">
                        <div className="md:col-span-6 space-y-4">
                          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                            {service.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-3">
                            <span
                              className="px-3.5 py-1.5 rounded-full text-xs font-mono font-bold text-black"
                              style={{ backgroundColor: accent }}
                            >
                              {service.startingPrice}
                            </span>
                            <Link
                              to={`/services#${service.slug}`}
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-amber-300"
                            >
                              Read Full Details <ArrowUpRight className="w-4 h-4" />
                            </Link>
                          </div>
                        </div>

                        <div className="md:col-span-6 grid sm:grid-cols-2 gap-2.5">
                          {(service.deliverables || []).slice(0, 6).map((item) => (
                            <div
                              key={item}
                              className="flex items-start gap-2 text-xs sm:text-sm text-zinc-300 bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5"
                            >
                              <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accent }} />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
