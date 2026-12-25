import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { ArrowUp } from "lucide-react";

/**
 * Zero-lag GPU-only reading progress bar (scaleX via MotionValue) + animated Back-to-Top button.
 */
export default function CinemaHud() {
  const { scrollYProgress } = useScroll();
  const smoothScale = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      const next = v > 0.12;
      setShowTop((prev) => (prev === next ? prev : next));
    });
  }, [scrollYProgress]);

  return (
    <>
      {/* Silky top progress line — runs purely on GPU compositor */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothScale }}
        className="fixed top-0 inset-x-0 h-[3px] origin-left bg-gradient-to-r from-amber-500 via-amber-300 to-emerald-400 z-[70] pointer-events-none"
      />

      {/* Animated circular Back-to-Top button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.7, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 12 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll back to top"
            className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-zinc-900 border border-amber-400/50 text-amber-300 flex items-center justify-center shadow-lg hover:bg-amber-400 hover:text-black transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
