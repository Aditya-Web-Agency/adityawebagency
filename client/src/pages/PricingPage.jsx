import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  ShieldCheck,
  ArrowUpRight,
  ChevronDown,
  Calculator,
  Lock,
} from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import PageTransition from "../components/animations/PageTransition";
import CinemaMasthead from "../components/animations/CinemaMasthead";
import TiltCard from "../components/animations/TiltCard";
import CtaBanner from "../components/home/CtaBanner";
import { useSiteData } from "../context/SiteDataContext";
import { formatINR } from "../services/api";
import { getAddonIcon, computePresetTotals } from "../utils/pricingHelpers";

export default function PricingPage() {
  const { packages, addons, faqs, settings } = useSiteData();
  const basePrice = Number(settings.startingPrice ?? 6500);
  const baseLabel = settings.baseFrontendLabel || "Frontend Website";
  const baseNote =
    settings.baseFrontendNote || "Hand-coded responsive UI & animations";
  const fixedMaint = Number(settings.defaultMonthlyMaintenance ?? 199);
  const maintLabel = settings.baseMaintenanceLabel || "Fixed Maintenance";
  const maintNote = settings.baseMaintenanceNote || "Uptime, edits, SSL & support";

  const buildAddons = (addons || []).filter(
    (a) => a.active !== false && a.kind !== "monthly"
  );
  const monthlyAddons = (addons || []).filter(
    (a) => a.active !== false && a.kind === "monthly"
  );
  const quickPresets = Array.isArray(settings.pricingPresets)
    ? settings.pricingPresets
    : [];

  const getAddonKey = (addon) => addon.slug || addon._id;

  const [selectedIds, setSelectedIds] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  const toggle = (id) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const pickedBuild = buildAddons.filter((a) => selectedIds.includes(getAddonKey(a)));
  const pickedMonthly = monthlyAddons.filter((a) => selectedIds.includes(getAddonKey(a)));

  const oneTimeTotal =
    basePrice + pickedBuild.reduce((s, a) => s + Number(a.price || 0), 0);
  const monthlyTotal =
    fixedMaint + pickedMonthly.reduce((s, a) => s + Number(a.price || 0), 0);

  const summaryItems = [
    baseLabel,
    ...pickedBuild.map((b) => b.label),
    maintLabel,
    ...pickedMonthly.map((m) => m.label),
  ].join(" + ");

  const shortAddonSummary = [...buildAddons, ...monthlyAddons]
    .slice(0, 5)
    .map(
      (a) =>
        `${a.label.split("(")[0].trim()} +${formatINR(a.price)}${
          a.kind === "monthly" ? "/mo" : " once"
        }`
    )
    .join(", ");

  const faqSchema =
    faqs && faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <PageTransition>
      <SeoHead
        title={`Website Pricing & Exact Calculator — ${formatINR(basePrice)} + ${formatINR(
          fixedMaint
        )}/mo Fixed | ${settings.agencyName || "Aditya Web Agency"}`}
        description={`Calculate exact website cost: ${baseLabel} ${formatINR(
          basePrice
        )} once, Fixed Maintenance ${formatINR(fixedMaint)}/mo${
          shortAddonSummary ? `, ${shortAddonSummary}` : ""
        }.`}
        path="/pricing"
        keywords="website cost India, website pricing West Bengal, affordable website developer Midnapore, monthly website maintenance, booking website price India, SEO setup cost, adityawebagency.in pricing"
        schemas={faqSchema ? [faqSchema] : []}
      />

      <CinemaMasthead
        reel="REEL 04 // EXACT PRICING"
        title="Simple Pricing. Zero"
        accentWord="Confusion."
        subtitle={`${baseLabel} starts at ${formatINR(basePrice)} with fixed ${formatINR(
          fixedMaint
        )}/mo maintenance${
          shortAddonSummary ? ` — add only what your business needs (${shortAddonSummary})` : ""
        }.`}
        ringText={`${formatINR(basePrice)} FRONTEND · ${formatINR(fixedMaint)}/MO FIXED · `}
        accentColor="#10b981"
      />

      {/* Interactive Exact Investment Planner (Front & Center!) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#060609] border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.26em] text-amber-400 mb-3">
              <Calculator className="w-4 h-4" /> Exact Investment Planner
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
              Build Your Exact{" "}
              <span className="font-editorial italic font-normal text-amber-400">
                Quote.
              </span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto">
              Every website begins with the{" "}
              <strong className="text-white">
                {formatINR(basePrice)} {baseLabel.toLowerCase()}
              </strong>{" "}
              and{" "}
              <strong className="text-emerald-400">
                fixed {formatINR(fixedMaint)}/month maintenance
              </strong>
              . Tap any optional add-on or real-world preset below.
            </p>
          </div>

          {/* Quick 1-Tap Real-World Presets */}
          {quickPresets.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
              {quickPresets.map((ex, i) => {
                const totals = computePresetTotals(ex, settings, addons);
                return (
                  <button
                    key={`${ex.title}-${i}`}
                    type="button"
                    onClick={() => setSelectedIds(ex.addonSlugs || [])}
                    className="text-left p-4 rounded-2xl bg-[#0e0e14] border border-white/10 hover:border-amber-400/60 transition-all group"
                  >
                    <div className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors">
                      {ex.title}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">{ex.subtitle}</div>
                    <div className="mt-2.5 flex items-center justify-between font-mono text-xs">
                      <span style={{ color: ex.accent || "#f59e0b" }} className="font-bold">
                        {formatINR(totals.oneTimeTotal)} once
                      </span>
                      <span className="text-emerald-400">
                        {formatINR(totals.monthlyTotal)}/mo
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="rounded-3xl bg-[#0e0e14] border border-amber-400/30 p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-start">
              {/* LEFT: Selections */}
              <div className="lg:col-span-7 space-y-7">
                {/* Locked Base */}
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400 mb-3">
                    Base Included (Always Fixed)
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/40 flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-sm text-white">
                          <Lock className="w-3.5 h-3.5 text-amber-400" />
                          {baseLabel}
                        </div>
                        <div className="text-xs text-zinc-300 mt-1">{baseNote}</div>
                      </div>
                      <span className="font-mono text-sm font-bold text-amber-300 shrink-0">
                        {formatINR(basePrice)}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/40 flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-sm text-white">
                          <Lock className="w-3.5 h-3.5 text-emerald-400" />
                          {maintLabel}
                        </div>
                        <div className="text-xs text-zinc-300 mt-1">{maintNote}</div>
                      </div>
                      <span className="font-mono text-sm font-bold text-emerald-300 shrink-0">
                        {formatINR(fixedMaint)}/mo
                      </span>
                    </div>
                  </div>
                </div>

                {/* One-Time Build Add-Ons */}
                {buildAddons.length > 0 && (
                  <div>
                    <div className="font-mono text-xs uppercase tracking-[0.22em] text-sky-400 mb-3">
                      Optional One-Time Add-Ons (Pay Once)
                    </div>
                    <div className="space-y-3">
                      {buildAddons.map((addon) => {
                        const key = getAddonKey(addon);
                        const Icon = getAddonIcon(addon.icon);
                        const active = selectedIds.includes(key);
                        const accent = addon.accent || "#38bdf8";
                        return (
                          <button
                            key={addon._id || key}
                            type="button"
                            onClick={() => toggle(key)}
                            className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start justify-between gap-4 ${
                              active
                                ? "bg-white/[0.07] border-amber-400"
                                : "bg-white/[0.02] border-white/10 hover:border-white/25"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                                style={{
                                  backgroundColor: `${accent}22`,
                                  color: accent,
                                }}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-bold text-sm sm:text-base text-white flex items-center gap-2">
                                  {addon.label}
                                </div>
                                {addon.note && (
                                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                                    {addon.note}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-mono text-sm font-bold text-white">
                                +{formatINR(addon.price)}
                              </div>
                              <div className="font-mono text-[10px] uppercase text-zinc-400">
                                One-time
                              </div>
                              <div
                                className={`mt-2 w-5 h-5 rounded ml-auto border flex items-center justify-center ${
                                  active
                                    ? "bg-amber-400 border-amber-400 text-black"
                                    : "border-white/25"
                                }`}
                              >
                                {active && <Check className="w-3.5 h-3.5" />}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Optional Monthly Growth Add-Ons */}
                {monthlyAddons.length > 0 && (
                  <div>
                    <div className="font-mono text-xs uppercase tracking-[0.22em] text-pink-400 mb-3">
                      Optional Monthly Growth Add-Ons
                    </div>
                    <div className="space-y-3">
                      {monthlyAddons.map((addon) => {
                        const key = getAddonKey(addon);
                        const Icon = getAddonIcon(addon.icon);
                        const active = selectedIds.includes(key);
                        const accent = addon.accent || "#ec4899";
                        return (
                          <button
                            key={addon._id || key}
                            type="button"
                            onClick={() => toggle(key)}
                            className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start justify-between gap-4 ${
                              active
                                ? "bg-emerald-500/10 border-emerald-400/70"
                                : "bg-white/[0.02] border-white/10 hover:border-white/25"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                                style={{
                                  backgroundColor: `${accent}22`,
                                  color: accent,
                                }}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-bold text-sm sm:text-base text-white">
                                  {addon.label}
                                </div>
                                {addon.note && (
                                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                                    {addon.note}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-mono text-sm font-bold text-emerald-300">
                                +{formatINR(addon.price)}/mo
                              </div>
                              <div className="font-mono text-[10px] uppercase text-zinc-400">
                                Monthly
                              </div>
                              <div
                                className={`mt-2 w-5 h-5 rounded ml-auto border flex items-center justify-center ${
                                  active
                                    ? "bg-emerald-400 border-emerald-400 text-black"
                                    : "border-white/25"
                                }`}
                              >
                                {active && <Check className="w-3.5 h-3.5" />}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: Sticky Itemized Receipt */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl bg-white/[0.03] border border-white/10 p-6 sm:p-7 space-y-5">
                <div className="font-mono text-xs uppercase tracking-[0.24em] text-amber-400">
                  // Itemized Quote
                </div>

                {/* One-time lines */}
                <div className="space-y-2 text-sm">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    One-Time Build Charges
                  </div>
                  <div className="flex justify-between text-zinc-200">
                    <span>{baseLabel} (Base)</span>
                    <span className="font-mono">{formatINR(basePrice)}</span>
                  </div>
                  {pickedBuild.map((b) => (
                    <div key={b._id || getAddonKey(b)} className="flex justify-between text-zinc-200">
                      <span>{b.label}</span>
                      <span className="font-mono">+{formatINR(b.price)}</span>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                    <span className="font-semibold text-white">One-Time Total</span>
                    <motion.span
                      key={oneTimeTotal}
                      initial={{ opacity: 0.4, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="font-display text-3xl sm:text-4xl font-bold text-white inline-block"
                    >
                      {formatINR(oneTimeTotal)}
                    </motion.span>
                  </div>
                </div>

                {/* Monthly lines */}
                <div className="space-y-2 text-sm pt-4 border-t border-white/10">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Monthly Charges
                  </div>
                  <div className="flex justify-between text-zinc-200">
                    <span>{maintLabel} (Fixed)</span>
                    <span className="font-mono text-emerald-300">
                      {formatINR(fixedMaint)}/mo
                    </span>
                  </div>
                  {pickedMonthly.map((m) => (
                    <div key={m._id || getAddonKey(m)} className="flex justify-between text-zinc-200">
                      <span>{m.label}</span>
                      <span className="font-mono text-emerald-300">
                        +{formatINR(m.price)}/mo
                      </span>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                    <span className="font-semibold text-white">Monthly Total</span>
                    <motion.span
                      key={monthlyTotal}
                      initial={{ opacity: 0.4, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="font-display text-2xl sm:text-3xl font-bold text-emerald-400 inline-block"
                    >
                      {formatINR(monthlyTotal)}/mo
                    </motion.span>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  *Zero hidden charges. Domain registration (.com/.in) is billed separately at actual registrar cost.
                </p>

                <Link
                  to={`/contact?package=${encodeURIComponent(
                    summaryItems
                  )}&budget=${encodeURIComponent(
                    `${formatINR(oneTimeTotal)} once + ${formatINR(monthlyTotal)}/mo`
                  )}`}
                  className="w-full py-4 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  Lock This Plan <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
          </div>
        </div>
      </section>

      {/* Ready-Made Packages Grid */}
      <section className="py-20 bg-[#030304]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-amber-400">
              Ready-Made Combinations
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white mt-2">
              Popular Website{" "}
              <span className="font-editorial italic font-normal text-amber-400">
                Packages.
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {packages.map((plan) => (
              <TiltCard
                key={plan._id || plan.name}
                accent={`${plan.accentColor || "#f59e0b"}38`}
                maxTilt={7}
                className={`rounded-[2rem] bg-[#0c0c12] border p-6 flex flex-col justify-between ${
                  plan.popular
                    ? "border-amber-400/70 shadow-[0_0_55px_rgba(245,158,11,0.16)]"
                    : "border-white/10"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                      {plan.tierLabel}
                    </span>
                    {plan.popular && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-black font-mono text-[9px] font-bold uppercase">
                        Popular
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                  <p className="text-xs text-zinc-400 mt-1">{plan.idealFor}</p>

                  <div className="mt-4 font-display text-4xl font-bold text-white tracking-tight">
                    {formatINR(plan.startingPrice)}
                    {plan.priceSuffix}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    + ₹{plan.monthlyMaintenance}/mo fixed
                  </div>

                  <p className="mt-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {plan.description}
                  </p>

                  <ul className="mt-4 pt-4 border-t border-white/[0.07] space-y-2">
                    {(plan.features || []).map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-zinc-200">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                    {(plan.notIncluded || []).map((n) => (
                      <li key={n} className="flex items-start gap-2 text-xs text-zinc-500">
                        <X className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.08]">
                  <Link
                    to={`/contact?package=${encodeURIComponent(plan.name)}`}
                    className={`w-full py-3 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      plan.popular
                        ? "bg-amber-400 text-black hover:bg-amber-300"
                        : "bg-white/[0.07] text-white hover:bg-white hover:text-black"
                    }`}
                  >
                    Select Package <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs (Guaranteed populated from live DB or default fallback!) */}
      <section className="py-20 bg-[#060609] border-t border-white/[0.08]" id="faq">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-amber-400">
              Clear Answers
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white mt-2">
              Frequently Asked{" "}
              <span className="font-editorial italic font-normal text-amber-400">
                Questions.
              </span>
            </h2>
          </div>

          <div className="divide-y divide-white/[0.1] border-y border-white/[0.1]">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq._id || faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full py-6 flex items-center justify-between gap-4 text-left"
                  >
                    <span
                      className={`text-base sm:text-xl font-semibold ${
                        isOpen ? "text-amber-300" : "text-white"
                      }`}
                    >
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-zinc-400 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-amber-400" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 text-sm sm:text-base text-zinc-300 leading-relaxed max-w-3xl">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner />
    </PageTransition>
  );
}
