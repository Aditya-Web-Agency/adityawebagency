import { Link } from "react-router-dom";
import { Check, ArrowUpRight, ShieldCheck, Calculator } from "lucide-react";
import { SubtitleHeader, Reveal } from "../animations/SubtitleReveal";
import { useSiteData } from "../../context/SiteDataContext";
import { formatINR } from "../../services/api";

export default function PricingPreview() {
  const { packages, addons, settings } = useSiteData();
  const topPlans = packages.slice(0, 4);
  const onceSummary = (addons || [])
    .filter((a) => a.active !== false && a.kind !== "monthly")
    .slice(0, 3)
    .map((a) => `${a.label.split("(")[0].trim()} +${formatINR(a.price)} once`)
    .join(" · ");
  const monthlyAddons = (addons || []).filter(
    (a) => a.active !== false && a.kind === "monthly"
  );

  return (
    <section className="py-16 sm:py-24 bg-[#070709]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SubtitleHeader
          align="center"
          eyebrow="EXACT PRICING"
          title="Frontend From"
          accentWord={`${formatINR(settings.startingPrice ?? 6500)}.`}
          subtitle={`${onceSummary ? `Add only what you need: ${onceSummary} · ` : ""}Fixed ${formatINR(
            settings.defaultMonthlyMaintenance ?? 199
          )}/mo maintenance.`}
          className="mb-12"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {topPlans.map((plan, idx) => (
            <Reveal key={plan._id || plan.name} delay={idx * 0.06}>
              <div
                className={`h-full rounded-2xl bg-[#101016] border p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_42px_-14px_rgba(0,0,0,0.75)] ${
                  plan.popular
                    ? "border-amber-400/60"
                    : "border-white/10 hover:border-amber-400/40"
                }`}
              >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {plan.tierLabel}
                  </span>
                  {plan.popular && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-black font-mono text-[9px] font-bold uppercase">
                      Popular
                    </span>
                  )}
                </div>

                <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                <div className="mt-3 font-display text-4xl font-bold text-white tracking-tight">
                  {formatINR(plan.startingPrice)}
                  {plan.priceSuffix}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />+ ₹{plan.monthlyMaintenance}/mo fixed
                </div>

                <p className="mt-3 text-sm text-zinc-300 leading-relaxed">{plan.description}</p>

                <ul className="mt-4 space-y-2">
                  {(plan.features || []).slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-zinc-200">
                      <Check
                        className="w-3.5 h-3.5 shrink-0 mt-0.5"
                        style={{ color: plan.accentColor || "#f59e0b" }}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.08]">
                <Link
                  to={`/contact?package=${encodeURIComponent(plan.name)}`}
                  className={`w-full py-2.5 rounded-full text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    plan.popular
                      ? "bg-amber-400 text-black hover:bg-amber-300"
                      : "bg-white/[0.07] text-white hover:bg-white hover:text-black"
                  }`}
                >
                  Choose Plan <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-[#101016] border border-amber-400/30 p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="font-mono text-xs uppercase tracking-wider text-emerald-400 mb-1.5">
              Fixed Maintenance &amp; Optional Growth Add-Ons
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {formatINR(settings.defaultMonthlyMaintenance ?? 199)}/month keeps your site fast &amp; updated.
            </h3>
            {monthlyAddons.length > 0 && (
              <p className="mt-2 text-sm sm:text-base text-zinc-300 leading-relaxed">
                Need growth &amp; outreach too? Add{" "}
                {monthlyAddons.map((m, idx) => (
                  <span key={m._id || m.slug}>
                    {idx > 0 && (idx === monthlyAddons.length - 1 ? " and " : ", ")}
                    <strong className="text-white">
                      {m.label} ({formatINR(m.price)}/mo)
                    </strong>
                  </span>
                ))}
                .
              </p>
            )}
          </div>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm shrink-0 transition-colors"
          >
            <Calculator className="w-4 h-4" />
            Open Budget Calculator
          </Link>
        </div>
      </div>
    </section>
  );
}
