import { motion } from "framer-motion";

/**
 * Widescreen film-frame shutter reveal (movie letterbox clip-path wipe).
 */
export function FilmFrame({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      initial={{ clipPath: "inset(14% 0% 14% 0% round 1.25rem)", opacity: 0.5 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 1.25rem)", opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`overflow-hidden ${className}`}
    >
      {children}
    </motion.div>
  );
}
