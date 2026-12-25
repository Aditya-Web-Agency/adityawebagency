import { SubtitleHeader, Reveal } from "../animations/SubtitleReveal";

const STEPS = [
  {
    id: "01",
    day: "Day 01",
    title: "Quick Discovery Call",
    desc: "Tell us your business, city, and goals on WhatsApp or call — zero technical jargon.",
    accent: "#f59e0b",
  },
  {
    id: "02",
    day: "Days 02–06",
    title: "Design & Custom Code",
    desc: "Clean, fast React frontend built from scratch — plus optional ₹5,000 server & payment gateway.",
    accent: "#38bdf8",
  },
  {
    id: "03",
    day: "Days 07–09",
    title: "Live Phone Review",
    desc: "Test your live staging link directly on mobile and desktop before launch.",
    accent: "#a855f7",
  },
  {
    id: "04",
    day: "Day 10+",
    title: "Launch & SEO Setup",
    desc: "Custom domain, SSL, speed check, and optional ₹1,500 one-time On-Site SEO indexing.",
    accent: "#10b981",
  },
  {
    id: "Monthly",
    title: "₹199/mo Fixed Care",
    day: "Ongoing",
    desc: "Uptime monitoring, minor text/photo edits on WhatsApp, renewal reminders & support.",
    accent: "#f43f5e",
  },
];

export default function ProcessTimeline() {
  return (
    <section className="py-16 sm:py-24 bg-[#0b0b10] border-y border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SubtitleHeader
          align="center"
          eyebrow="HOW WE WORK"
          title="From Idea to Live Website in"
          accentWord="5 Clear Steps."
          subtitle="Simple milestones so you always know what happens next."
          className="mb-12"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {STEPS.map((step, idx) => (
            <Reveal key={step.id} delay={idx * 0.06}>
              <div className="h-full rounded-2xl bg-[#101016] border border-white/[0.08] p-5 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/40">
                <div className="flex items-center justify-between">
                  <span
                    className="w-9 h-9 rounded-full border flex items-center justify-center font-mono text-xs font-bold"
                    style={{ borderColor: step.accent, color: step.accent }}
                  >
                    {step.id}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-zinc-400">
                    {step.day}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white">{step.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
