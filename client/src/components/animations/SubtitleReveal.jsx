import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Crisp, clearly visible GPU-only masked section header reveal.
 * Uses viewport amount: "some" so tall blocks on small screens never stay hidden.
 */
export function SubtitleHeader({
  eyebrow = "OVERVIEW",
  title,
  accentWord,
  subtitle,
  align = "left",
  className = "",
}) {
  const isCenter = align === "center";
  return (
    <div className={`${isCenter ? "text-center mx-auto max-w-3xl" : "max-w-3xl"} ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.45, ease: EASE }}
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/25 mb-4 ${
          isCenter ? "mx-auto" : ""
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300">
          {eyebrow}
        </span>
      </motion.div>

      <div className="overflow-hidden">
        <motion.h2
          initial={{ y: "80%", opacity: 0 }}
          whileInView={{ y: "0%", opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] text-[#F7F5EF]"
        >
          {title}{" "}
          {accentWord && (
            <span className="font-editorial italic font-normal text-amber-400 tracking-normal">
              {accentWord}
            </span>
          )}
        </motion.h2>
      </div>

      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.52, delay: 0.1, ease: EASE }}
          className={`mt-4 text-base sm:text-lg text-zinc-300 leading-relaxed ${
            isCenter ? "mx-auto max-w-2xl" : "max-w-2xl"
          }`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

/**
 * Lightweight GPU-only slide-up reveal wrapper for cards & sections.
 */
export function Reveal({ children, delay = 0, className = "", y = 24 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.5, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SubtitleLine({ children, boxed = false, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.48, ease: EASE }}
      className={`${
        boxed
          ? "bg-white/[0.04] inline-block px-4 py-2 rounded-xl border border-white/10 border-l-2 border-l-amber-400"
          : ""
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
