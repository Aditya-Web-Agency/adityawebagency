import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight, Lock, Phone } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useSiteData } from "../../context/SiteDataContext";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/works", label: "Works" },
  { to: "/pricing", label: "Pricing" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const SPRING = { type: "spring", stiffness: 420, damping: 32 };

export default function Navbar() {
  const { settings } = useSiteData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredPath, setHoveredPath] = useState(null);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const next = window.scrollY > 36;
        setScrolled((prev) => (prev === next ? prev : next));
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const phoneClean = String(settings.phone || "+91 9476477956").replace(/\s+/g, "");

  return (
    <>
      {/* Outer fixed wrapper with clean solid top fade when scrolled */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5 pt-2.5 sm:pt-3 pb-2 pointer-events-none">
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-x-0 top-0 h-20 transition-opacity duration-300 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(to bottom, #070709 0%, #070709 55%, rgba(7,7,9,0) 100%)",
          }}
        />
        <motion.nav
          aria-label="Primary Navigation"
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-auto relative mx-auto w-full overflow-hidden rounded-2xl sm:rounded-full pl-2.5 pr-2.5 sm:pl-4 sm:pr-2.5 h-14 sm:h-[60px] flex items-center justify-between gap-2.5 lg:gap-3 transition-[max-width,background-color,border-color,box-shadow] duration-300 ease-out border ${
            scrolled
              ? "max-w-[1180px] bg-[#0c0c12] border-amber-400/25 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
              : "max-w-7xl bg-[#0a0a0f] border-white/[0.11] shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
          }`}
        >
          {/* Subtle top golden hairline accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-8 right-8 sm:left-12 sm:right-12 h-[1px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"
          />

          {/* Left: Brand Lockup */}
          <div className="min-w-0 shrink">
            <BrandLogo size="sm" />
          </div>

          {/* Center: Sculpted Navigation Dock with Gliding Hover + Active Pills */}
          <ul
            onMouseLeave={() => setHoveredPath(null)}
            className="hidden lg:flex items-center gap-0.5 shrink-0 rounded-full bg-white/[0.03] border border-white/[0.08] p-1"
          >
            {NAV_LINKS.map((item) => {
              const isHovered = hoveredPath === item.to;
              return (
                <li key={item.to} onMouseEnter={() => setHoveredPath(item.to)}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      `relative block whitespace-nowrap px-3 xl:px-3.5 py-1.5 rounded-full text-[13px] font-semibold tracking-wide transition-colors duration-200 ${
                        isActive ? "text-black" : "text-zinc-300 hover:text-white"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* Sliding ghost hover highlight */}
                        {isHovered && !isActive && (
                          <motion.span
                            layoutId="nav-hover-ghost"
                            transition={SPRING}
                            className="absolute inset-0 rounded-full bg-white/[0.08]"
                          />
                        )}

                        {/* Gliding active amber pill */}
                        {isActive && (
                          <motion.span
                            layoutId="nav-active-glide"
                            transition={SPRING}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.35)]"
                          />
                        )}

                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {isActive && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="w-1.5 h-1.5 rounded-full bg-black"
                            />
                          )}
                          {item.label}
                        </span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {/* Right: Action Cluster */}
          <div className="hidden md:flex items-center gap-1.5 xl:gap-2 shrink-0">
            {/* Compact live Call pulse button */}
            <motion.a
              href={`tel:${phoneClean}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={`Call ${settings.phone}`}
              aria-label="Call Studio"
              className="hidden xl:inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 h-9 rounded-full bg-emerald-500/10 border border-emerald-400/25 hover:border-emerald-400/60 text-emerald-300 text-[11px] font-mono font-semibold transition-colors"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <Phone className="w-3 h-3" />
              <span>Live</span>
            </motion.a>

            {/* Admin lock icon with spin/glow hover */}
            <motion.div whileHover={{ scale: 1.06, rotate: -6 }} whileTap={{ scale: 0.92 }}>
              <Link
                to="/admin"
                title="Admin Portal"
                aria-label="Admin Portal"
                className="w-9 h-9 rounded-full border border-white/10 bg-white/[0.04] flex items-center justify-center text-zinc-400 hover:text-amber-300 hover:border-amber-400/50 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

            {/* Signature CTA with animated sheen & dual-arrow swap */}
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <Link
                to="/contact"
                className="group relative inline-flex items-center gap-2 whitespace-nowrap px-4 xl:px-5 h-10 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-black text-[13px] font-bold overflow-hidden shadow-[0_6px_22px_rgba(245,158,11,0.28)]"
              >
                {/* Sliding GPU highlight sheen */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent skew-x-[-22deg] transition-transform duration-500 group-hover:translate-x-[360%]"
                />
                <span className="relative z-10">Start Project</span>
                <span className="relative z-10 w-5 h-5 rounded-full bg-black/15 flex items-center justify-center overflow-hidden">
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-4 group-hover:-translate-y-4" />
                  <ArrowUpRight className="w-3.5 h-3.5 absolute -translate-x-4 translate-y-4 transition-transform duration-300 group-hover:translate-x-0 group-hover:translate-y-0" />
                </span>
              </Link>
            </motion.div>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <Link
              to="/contact"
              className="md:hidden inline-flex items-center justify-center h-9 px-4 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 text-black text-xs font-bold shadow-sm whitespace-nowrap"
            >
              Book
            </Link>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.06] flex items-center justify-center text-white shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                {menuOpen ? (
                  <motion.span
                    key="x"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <X className="w-4 h-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="m"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <Menu className="w-4 h-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </motion.nav>
      </header>

      {/* Animated Mobile Full-Screen Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-[#070709] pt-24 pb-8 px-6 flex flex-col justify-between overflow-y-auto lg:hidden"
          >
            <div className="space-y-1 my-auto">
              <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                Navigation
              </div>
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -22 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 + idx * 0.045, duration: 0.28 }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      `group flex items-baseline justify-between py-3.5 border-b border-white/[0.08] font-display text-3xl font-bold tracking-tight transition-colors ${
                        isActive ? "text-amber-400" : "text-white hover:text-amber-300"
                      }`
                    }
                  >
                    <span className="inline-flex items-center gap-2">
                      {item.label}
                      <ArrowUpRight className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </span>
                    <span className="font-mono text-xs text-zinc-600">0{idx + 1}</span>
                  </NavLink>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28 }}
              className="space-y-3 pt-6 border-t border-white/10"
            >
              <div className="text-xs font-mono text-zinc-400">
                Frontend{" "}
                <strong className="text-white">
                  ₹{Number(settings.startingPrice || 6500).toLocaleString("en-IN")}
                </strong>{" "}
                +{" "}
                <strong className="text-emerald-400">
                  ₹{settings.defaultMonthlyMaintenance || 199}/mo
                </strong>{" "}
                fixed
              </div>
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`tel:${phoneClean}`}
                  className="py-3 rounded-full bg-white/10 text-center text-sm font-bold text-white"
                >
                  Call Studio
                </a>
                <Link
                  to="/admin"
                  className="py-3 rounded-full border border-white/15 text-center text-sm font-semibold text-zinc-300 flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" /> Admin
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
