import { useEffect } from "react";
import { motion } from "framer-motion";
import { X, ExternalLink, Clock, IndianRupee, CheckCircle2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[80] bg-black/85 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#101015] border border-white/15 shadow-2xl"
      >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/70 border border-white/20 text-white flex items-center justify-center hover:bg-amber-400 hover:text-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-[16/9] max-h-[340px] w-full bg-zinc-900 overflow-hidden">
              {project.imagePath ? (
                <img
                  src={project.imagePath}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    background: `radial-gradient(circle, ${project.accentColor || "#f59e0b"}35, #101015)`,
                  }}
                >
                  <Sparkles className="w-16 h-16 text-amber-400/70" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-[#101015]/30 to-transparent" />
              <div className="absolute bottom-5 left-6 right-16">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-black font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
                  {project.category}
                </span>
                <h2 className="text-2xl sm:text-4xl font-bold text-white">
                  {project.title}
                </h2>
                <p className="text-sm text-zinc-300 mt-1">{project.clientType}</p>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <p className="text-base text-zinc-200 leading-relaxed">
                {project.shortPitch}
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-4 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-[11px] font-mono uppercase text-zinc-400">
                      Delivery Time
                    </div>
                    <div className="text-sm font-bold text-white">
                      {project.deliveryTime || "7 Days"}
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-4 flex items-center gap-3">
                  <IndianRupee className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-[11px] font-mono uppercase text-zinc-400">
                      Estimated Scope
                    </div>
                    <div className="text-sm font-bold text-white">
                      {project.budgetRange || "₹6,500+"}
                    </div>
                  </div>
                </div>
              </div>

              {project.workDone?.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-amber-400 mb-3">
                    Work Delivered
                  </h3>
                  <ul className="space-y-2.5">
                    {project.workDone.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.frameworks?.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-amber-400 mb-3">
                    Technology Stack
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {project.frameworks.map((fw) => (
                      <span
                        key={fw}
                        className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-mono text-zinc-200"
                      >
                        {fw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {project.clientResponse && (
                <div className="rounded-2xl bg-amber-500/[0.07] border border-amber-400/20 p-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400 mb-2">
                    Client Feedback
                  </div>
                  <p className="text-sm sm:text-base text-zinc-100 italic leading-relaxed">
                    “{project.clientResponse.replace(/^"|"$/g, "")}”
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {project.liveLink && (
                  <a
                    href={project.liveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm transition-colors"
                  >
                    Visit Live Website
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <Link
                  to={`/contact?package=${encodeURIComponent(project.category || "Website")}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/10 text-white font-semibold text-sm transition-colors"
                >
                  Request Similar Build
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
  );
}
