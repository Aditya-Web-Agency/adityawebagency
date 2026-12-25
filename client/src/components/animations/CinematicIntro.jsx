import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];
const CURTAIN_EASE = [0.76, 0, 0.24, 1];

// Plays once per full page load; never replays during in-app route navigation.
let playedThisLoad = false;

/**
 * Full-viewport GPU-only brand title opening ("ADITYA WEB AGENCY")
 * with masked reveal, amber progress line, and silky curtain lift.
 */
export default function CinematicIntro() {
  const [visible, setVisible] = useState(() => {
    if (playedThisLoad) return false;
    if (typeof window !== "undefined") {
      if (window.location.pathname.startsWith("/admin")) return false;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    }
    return true;
  });

  const dismiss = () => {
    playedThisLoad = true;
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    document.body.style.overflow = "hidden";
    const timer = setTimeout(dismiss, 1650);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          onClick={dismiss}
          initial={{ y: 0 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.72, ease: CURTAIN_EASE },
          }}
          className="fixed inset-0 z-[100] bg-[#050507] flex flex-col justify-between px-6 sm:px-12 py-8 sm:py-10 cursor-pointer select-none overflow-hidden"
          role="dialog"
          aria-label="Aditya Web Agency — click anywhere to skip"
        >
          {/* Subtle top bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="flex items-center justify-between font-mono text-[10px] sm:text-xs uppercase tracking-[0.28em] text-zinc-500"
          >
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              Midnapore · West Bengal
            </span>
            <span>Est. 2023</span>
          </motion.div>

          {/* CENTER: Full-breadth giant brand wordmark */}
          <div className="my-auto text-center w-full">
            <div className="overflow-hidden">
              <motion.div
                initial={{ y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.62, delay: 0.08, ease: EASE }}
                className="font-display font-bold uppercase tracking-[-0.04em] leading-[0.9] text-[#F7F5EF]"
                style={{ fontSize: "clamp(3.1rem, 13.5vw, 12rem)" }}
              >
                Aditya
              </motion.div>
            </div>

            <div className="overflow-hidden mt-1">
              <motion.div
                initial={{ y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.22, ease: EASE }}
                className="font-editorial italic font-normal leading-[0.92] text-amber-400 tracking-[-0.01em]"
                style={{ fontSize: "clamp(2.8rem, 11.2vw, 10rem)" }}
              >
                Web Agency
              </motion.div>
            </div>

            {/* Thin amber line sweeping outward */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.85, delay: 0.45, ease: EASE }}
              className="mx-auto mt-7 h-[2px] w-48 sm:w-80 bg-gradient-to-r from-transparent via-amber-400 to-transparent origin-center"
            />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.55, ease: EASE }}
              className="mt-5 font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-zinc-400"
            >
              Websites · Management · SEO · Social Media
            </motion.p>
          </div>

          {/* Bottom progress bar + skip hint */}
          <div className="space-y-3">
            <div className="h-[2px] w-full bg-white/10 overflow-hidden rounded-full">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.55, ease: "linear" }}
                className="h-full origin-left bg-gradient-to-r from-amber-500 via-amber-300 to-emerald-400"
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
              <span>IIT Roorkee Certified Studio</span>
              <span>Click to skip →</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
