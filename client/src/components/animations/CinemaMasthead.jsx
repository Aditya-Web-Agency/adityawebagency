import { motion } from "framer-motion";
import SpotlightCanvas from "./SpotlightCanvas";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Clean GPU-only animated page masthead (masked slide-up title, zero blur/canvas lag).
 */
export default function CinemaMasthead({
  reel = "PAGE",
  title,
  accentWord,
  subtitle,
  accentColor = "#f59e0b",
  children,
}) {
  return (
    <section className="relative pt-28 sm:pt-32 pb-12 sm:pb-16 bg-[#070709] border-b border-white/[0.08] overflow-hidden">
      <SpotlightCanvas />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300 mb-5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            {reel}
          </motion.div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: "85%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.62, ease: EASE }}
              className="font-display font-bold tracking-[-0.03em] leading-[1.06] text-3xl sm:text-5xl lg:text-6xl text-[#F7F5EF]"
            >
              {title}{" "}
              {accentWord && (
                <span className="font-editorial italic font-normal" style={{ color: accentColor }}>
                  {accentWord}
                </span>
              )}
            </motion.h1>
          </div>

          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.12, ease: EASE }}
              className="mt-4 text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl"
            >
              {subtitle}
            </motion.p>
          )}
        </div>

        {children && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18, ease: EASE }}
            className="mt-8"
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}
