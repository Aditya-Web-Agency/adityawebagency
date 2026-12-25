import { Check, X } from "lucide-react";
import { SubtitleHeader } from "../animations/SubtitleReveal";

const ROWS = [
  {
    feature: "Loading Speed",
    template: "Slow (3–6s, bloated plugins)",
    custom: "Instant (<1.5s hand-coded React)",
  },
  {
    feature: "Design & Readability",
    template: "Generic cookie-cutter templates",
    custom: "Bespoke, ultra-readable + cinematic motion",
  },
  {
    feature: "SEO & Local Ranking",
    template: "Basic plugin defaults",
    custom: "Semantic HTML5, JSON-LD schema & city SEO",
  },
  {
    feature: "Security & Control",
    template: "Vulnerable WordPress plugins",
    custom: "Clean MERN architecture & encrypted admin vault",
  },
  {
    feature: "After-Launch Care",
    template: "Freelancer disappears",
    custom: "₹199/month dedicated management & updates",
  },
];

export default function ComparisonStrip() {
  return (
    <section className="py-20 sm:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <SubtitleHeader
          align="center"
          eyebrow="SCENE 06 // WHY CUSTOM CODE"
          title="Templates vs"
          accentWord="Aditya Web Agency."
          className="mb-12"
        />

        <div className="rounded-3xl bg-[#101015] border border-white/[0.08] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02]">
                  <th className="py-4 px-6 font-mono text-xs uppercase tracking-wider text-zinc-400">
                    Criteria
                  </th>
                  <th className="py-4 px-6 font-mono text-xs uppercase tracking-wider text-red-400/90">
                    Cheap Templates (WP/Wix)
                  </th>
                  <th className="py-4 px-6 font-mono text-xs uppercase tracking-wider text-emerald-400">
                    Our Custom Stack
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 font-semibold text-white">{row.feature}</td>
                    <td className="py-4 px-6 text-zinc-400">
                      <span className="inline-flex items-center gap-2">
                        <X className="w-4 h-4 text-red-400 shrink-0" />
                        {row.template}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-zinc-100 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        {row.custom}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
