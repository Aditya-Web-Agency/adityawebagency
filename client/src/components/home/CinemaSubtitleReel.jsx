import { Link } from "react-router-dom";
import { ArrowUpRight, Monitor, Server, CreditCard, Search, MapPin, Instagram } from "lucide-react";
import { SubtitleHeader, Reveal } from "../animations/SubtitleReveal";

const RATE_CARD = [
  {
    icon: Monitor,
    label: "Frontend Website",
    price: "₹6,500",
    term: "One-time base",
    desc: "Fast, mobile-first multi-page React site with gallery, services, menu & WhatsApp.",
    accent: "#f59e0b",
  },
  {
    icon: Server,
    label: "Server / Management",
    price: "+₹5,000",
    term: "One-time add-on",
    desc: "Restaurant booking, turf slots, gym membership cards, tuition centre & admin panel.",
    accent: "#38bdf8",
  },
  {
    icon: CreditCard,
    label: "Payment Gateway",
    price: "+₹3,000",
    term: "One-time add-on",
    desc: "Online UPI, cards & netbanking via Razorpay / PhonePe checkout.",
    accent: "#10b981",
  },
  {
    icon: Search,
    label: "On-Site SEO Setup",
    price: "₹1,500",
    term: "One-time (NOT monthly)",
    desc: "Meta tags, schema markup, sitemap.xml, Search Console indexing & speed tuning.",
    accent: "#22d3ee",
  },
  {
    icon: MapPin,
    label: "Google Business Profile",
    price: "₹500/mo",
    term: "Optional monthly",
    desc: "Maps ranking care, weekly posts, photos, Q&A & review reply support.",
    accent: "#f97316",
  },
  {
    icon: Instagram,
    label: "Instagram Handling",
    price: "₹1,000/mo",
    term: "22 images + 2 reels",
    desc: "Monthly content, captions, hashtags & consistent posting for your brand.",
    accent: "#ec4899",
  },
];

export default function CinemaSubtitleReel() {
  return (
    <section
      aria-label="Clear Rate Card Overview"
      className="py-16 sm:py-24 bg-[#0b0b10] border-b border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SubtitleHeader
            eyebrow="TRANSPARENT RATE CARD"
            title="Know Every Single Cost"
            accentWord="Upfront."
            subtitle="Every website starts at ₹6,500 frontend + fixed ₹199/month maintenance. Pick only the extra modules your business actually needs."
          />
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-sm font-bold shrink-0 transition-colors"
          >
            Open Cost Calculator <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {RATE_CARD.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.label} delay={idx * 0.06}>
                <div className="h-full rounded-2xl bg-[#101016] border border-white/[0.08] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/45 hover:shadow-[0_18px_38px_-14px_rgba(0,0,0,0.7)] flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10"
                        style={{ backgroundColor: `${item.accent}1f`, color: item.accent }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="text-right">
                        <div className="font-display text-2xl font-bold text-white leading-none">
                          {item.price}
                        </div>
                        <div className="font-mono text-[10px] uppercase tracking-wider mt-1" style={{ color: item.accent }}>
                          {item.term}
                        </div>
                      </div>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">{item.label}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed mt-2">{item.desc}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
