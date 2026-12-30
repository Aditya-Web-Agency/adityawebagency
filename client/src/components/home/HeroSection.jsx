import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  GraduationCap,
  Award,
  Star,
} from "lucide-react";
import SpotlightCanvas from "../animations/SpotlightCanvas";
import { useSiteData } from "../../context/SiteDataContext";

const EASE = [0.22, 1, 0.36, 1];

export default function HeroSection() {
  const { settings, addons } = useSiteData();
  const [subIdx, setSubIdx] = useState(0);
  const waNum = String(settings.whatsapp || "919476477956").replace(/[^0-9]/g, "");
  const basePrice = Number(settings.startingPrice ?? 6500);
  const maint = Number(settings.defaultMonthlyMaintenance ?? 199);

  const activeAddons = (addons || []).filter((a) => a.active !== false);
  const onceAddons = activeAddons.filter((a) => a.kind !== "monthly");
  const monthlyAddons = activeAddons.filter((a) => a.kind === "monthly");

  const subtitleLines = [
    {
      tag: "BASE BUILD",
      text: `${settings.baseFrontendLabel || "Hand-coded React frontend website"} — ₹${basePrice.toLocaleString("en-IN")} once.`,
    },
    ...(onceAddons[0]
      ? [
          {
            tag: "ADD-ON",
            text: `${onceAddons[0].label} — +₹${Number(onceAddons[0].price).toLocaleString("en-IN")} once.`,
          },
        ]
      : []),
    ...(onceAddons.length > 1
      ? [
          {
            tag: "MODULES",
            text: onceAddons
              .slice(1, 3)
              .map((a) => `${a.label.split("(")[0].trim()} +₹${Number(a.price).toLocaleString("en-IN")} once`)
              .join(" · "),
          },
        ]
      : []),
    {
      tag: "MONTHLY",
      text: [
        `Fixed ₹${maint}/mo care`,
        ...monthlyAddons.slice(0, 2).map((m) => `${m.label.split("/")[0].trim()} ₹${Number(m.price).toLocaleString("en-IN")}/mo`),
      ].join(" · "),
    },
  ];

  const tickerItems = [
    `${(settings.baseFrontendLabel || "FRONTEND").toUpperCase()} ₹${basePrice.toLocaleString("en-IN")} ONCE`,
    ...activeAddons.map(
      (a) =>
        `${a.label.split("(")[0].trim().toUpperCase()} ${
          a.kind === "monthly"
            ? `₹${Number(a.price).toLocaleString("en-IN")}/MO`
            : `+₹${Number(a.price).toLocaleString("en-IN")} ONCE`
        }`
    ),
    `FIXED MAINTENANCE ₹${maint}/MO`,
    "IIT ROORKEE CERTIFIED",
  ];

  useEffect(() => {
    const id = setInterval(() => setSubIdx((i) => (i + 1) % subtitleLines.length), 3200);
    return () => clearInterval(id);
  }, [subtitleLines.length]);

  const sub = subtitleLines[subIdx % subtitleLines.length];

  return (
    <section
      aria-label="Hero — Aditya Web Agency"
      className="relative bg-[#070709] text-[#F7F5EF] pt-28 sm:pt-32 lg:pt-36 border-b border-white/[0.08] overflow-hidden"
    >
      <SpotlightCanvas />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pb-14 sm:pb-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-mono text-[11px] uppercase tracking-wider text-amber-300">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                Midnapore · West Bengal · Pan-India
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 font-mono text-[11px] text-emerald-300">
                <Star className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                5.0 Google Rated
              </span>
            </motion.div>

            {/* Masked Line-by-Line Slide Reveal */}
            <h1 className="font-display font-bold tracking-[-0.03em] leading-[1.05] text-4xl sm:text-5xl lg:text-[3.85rem] text-white">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.65, delay: 0.06, ease: EASE }}
                  className="block"
                >
                  Fast, Modern Websites
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
                  className="block font-editorial italic font-normal text-amber-400"
                >
                  Built to Grow
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.65, delay: 0.26, ease: EASE }}
                  className="block"
                >
                  Your Business.
                </motion.span>
              </span>
            </h1>

            {/* Smooth Live Subtitle Bar */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: EASE }}
              className="subtitle-glass rounded-2xl px-4 sm:px-5 py-3.5 border-l-4 border-l-amber-400 flex items-center justify-center sm:justify-between gap-4 max-w-2xl mx-auto lg:mx-0"
            >
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-400 mb-0.5">
                  CC · {sub.tag}
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={subIdx}
                    initial={{ opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -7 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="text-sm sm:text-[15px] text-white font-medium"
                  >
                    {sub.text}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="hidden sm:flex gap-1.5 shrink-0">
                {subtitleLines.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSubIdx(i)}
                    aria-label={`Highlight ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === subIdx ? "w-5 bg-amber-400" : "w-1.5 bg-zinc-600"
                    }`}
                  />
                ))}
              </div>
            </motion.div>

            {/* Clear bullets */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.42, ease: EASE }}
              className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-zinc-200 w-fit sm:w-full max-w-2xl mx-auto lg:mx-0 text-left"
            >
              {[
                `${settings.baseFrontendLabel || "Frontend Website"}: ₹${basePrice.toLocaleString("en-IN")} once`,
                ...onceAddons.slice(0, 2).map(
                  (a) => `${a.label.split("(")[0].trim()}: +₹${Number(a.price).toLocaleString("en-IN")} once`
                ),
                `Fixed Maintenance: ₹${maint}/month`,
              ].map((line) => (
                <div key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </motion.div>

            {/* Tactile Spring CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5, ease: EASE }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2"
            >
              <motion.div whileHover={{ y: -2, scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/pricing"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm transition-colors shadow-lg shadow-amber-500/20"
                >
                  Exact Pricing &amp; Calculator
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/works"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-amber-400/50 text-white font-semibold text-sm transition-colors"
                >
                  View Our Works
                </Link>
              </motion.div>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                  "Hello Aditya Web Agency! I'd like to discuss a website."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-emerald-500/10 border border-emerald-400/35 hover:bg-emerald-500/20 text-emerald-300 font-semibold text-sm transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                WhatsApp
              </motion.a>
            </motion.div>
          </div>

          {/* RIGHT: Gently floating Featured Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="lg:col-span-5"
          >
            <div className="animate-float-soft group rounded-3xl bg-[#101016] border border-white/10 hover:border-amber-400/40 overflow-hidden shadow-2xl transition-colors">
              <div className="aspect-[16/10] bg-zinc-900 relative overflow-hidden">
                <img
                  src="https://res.cloudinary.com/fcdcgffw/image/upload/v1798215180/aditya-web-agency/projects/powerplay-turf-booking.webp"
                  alt="Powerplay Turf — built by Aditya Web Agency"
                  className="w-full h-full object-cover scale-[1.03] transition-transform duration-700 group-hover:scale-[1.08]"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101016] via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-400 text-black font-mono text-[10px] font-bold uppercase">
                      Featured Build
                    </span>
                    <div className="text-lg font-bold text-white mt-1">
                      Powerplay Turf Booking
                    </div>
                  </div>
                  <Link
                    to="/works"
                    className="text-xs font-semibold text-amber-300 hover:underline shrink-0"
                  >
                    All Works →
                  </Link>
                </div>
              </div>

              <div className="p-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 transition-colors hover:border-amber-400/35">
                  <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                    <GraduationCap className="w-4 h-4" /> IIT Roorkee
                  </div>
                  <div className="text-zinc-400 mt-1">Full Stack Certified</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 transition-colors hover:border-emerald-400/35">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <Award className="w-4 h-4" /> IWA 2024
                  </div>
                  <div className="text-zinc-400 mt-1">Lead Dev Certified</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 transition-colors hover:border-emerald-400/35">
                  <div className="flex items-center gap-1.5 text-white font-semibold">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" /> ₹{maint}/mo Fixed
                  </div>
                  <div className="text-zinc-400 mt-1">Uptime &amp; WhatsApp Care</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 transition-colors hover:border-white/25">
                  <div className="font-semibold text-white">30+ Live Sites</div>
                  <div className="text-zinc-400 mt-1">Fast Mobile Builds</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Ultra-lightweight GPU translate3d marquee ribbon */}
      <div className="border-t border-white/[0.08] bg-black/60 py-3 overflow-hidden">
        <div className="animate-marquee-smooth flex items-center gap-9">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span
              key={i}
              className="flex items-center gap-9 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-300 whitespace-nowrap"
            >
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
