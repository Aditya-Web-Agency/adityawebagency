import { Link } from "react-router-dom";
import {
  Code2,
  ShieldCheck,
  TrendingUp,
  MapPin,
  LayoutDashboard,
  ShoppingBag,
  Globe,
  CheckCircle2,
  ArrowUpRight,
  Cpu,
  Sparkles,
} from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import PageTransition from "../components/animations/PageTransition";
import CinemaMasthead from "../components/animations/CinemaMasthead";
import TiltCard from "../components/animations/TiltCard";
import CtaBanner from "../components/home/CtaBanner";
import { useSiteData } from "../context/SiteDataContext";

const ICON_MAP = { Code2, ShieldCheck, TrendingUp, MapPin, LayoutDashboard, ShoppingBag, Globe, Sparkles };

const MAINTENANCE_INCLUDED = [
  "24/7 uptime health monitoring & fast recovery",
  "Minor text, phone, address & menu edits on WhatsApp",
  "Photo, gallery & banner swaps",
  "SSL certificate & domain renewal reminders",
  "Monthly Core Web Vitals speed & mobile audit",
  "Dependency security patches & backup checks",
  "Broken link & contact form delivery checks",
  "Direct priority care from the developer",
];

const TECH_STACK = [
  { name: "React + Vite", role: "Instant UI Engine" },
  { name: "Tailwind CSS v4", role: "Responsive Styling" },
  { name: "GSAP + Lenis", role: "Cinema Scroll Physics" },
  { name: "Framer Motion", role: "Fluid Page Transitions" },
  { name: "Node.js + Express", role: "API & Server Control" },
  { name: "MongoDB Atlas", role: "Cloud Database" },
  { name: "Cloudinary", role: "Global Media CDN" },
  { name: "Vercel & GitHub", role: "Zero-Downtime Hosting" },
];

export default function ServicesPage() {
  const { services, settings } = useSiteData();

  const serviceListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Aditya Web Agency Services",
    url: "https://adityawebagency.in/services",
    itemListElement: (services || []).map((svc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: svc.title,
        description: svc.description,
        serviceType: svc.billingType || svc.title,
        areaServed: "India",
        provider: {
          "@type": "ProfessionalService",
          name: "Aditya Web Agency",
          url: "https://adityawebagency.in/",
        },
        url: `https://adityawebagency.in/services#${svc.slug}`,
      },
    })),
  };

  return (
    <PageTransition>
      <SeoHead
        title="Services — Web Development ₹6,500, Server +₹5,000, ₹199/mo Care & SEO | Aditya Web Agency"
        description="Custom React websites from ₹6,500, ₹199/mo fixed maintenance, booking & gym/tuition servers (+₹5,000), payment gateway (+₹3,000), On-Site SEO (₹1,500 once), Google Profile (₹500/mo) & Instagram (22 posts + 2 reels at ₹1,000/mo)."
        path="/services"
        keywords="web development Midnapore, custom website ₹6500, ₹199 monthly website maintenance, restaurant booking website, gym membership website, local SEO setup West Bengal, Google Business Profile management Midnapore, Instagram marketing India, adityawebagency.in"
        schemas={serviceListSchema}
      />

      <CinemaMasthead
        reel="REEL 02 // SERVICES"
        title="Everything Your Brand Needs,"
        accentWord="Clearly Built."
        subtitle="No agency fluff or hidden jargon. Every service below lists exact deliverables, ideal businesses, and honest starting prices."
        ringText="WEBSITES · ₹199/MO CARE · SEO · GBP · "
      >
        <div className="flex flex-wrap gap-2.5">
          {services.map((s) => (
            <a
              key={s.slug}
              href={`#${s.slug}`}
              className="px-4 py-2 rounded-full bg-white/[0.04] border border-white/15 hover:border-amber-400 hover:bg-amber-400 hover:text-black font-mono text-xs text-zinc-200 transition-all"
            >
              {s.number} · {s.title}
            </a>
          ))}
        </div>
      </CinemaMasthead>

      {/* Editorial Alternating Full-Width Service Chapters */}
      <section className="bg-[#030304] divide-y divide-white/[0.08]">
        {services.map((service, idx) => {
          const Icon = ICON_MAP[service.icon] || Globe;
          const accent = service.accentColor || "#f59e0b";
          const isEven = idx % 2 === 1;
          return (
            <article
              key={service._id || service.slug}
              id={service.slug}
              className="scroll-mt-24 py-14 sm:py-20"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className={`lg:col-span-6 space-y-5 ${isEven ? "lg:order-2" : ""}`}>
                  <div className="flex items-center gap-3">
                    <span
                      className="font-display font-black text-4xl sm:text-5xl opacity-90"
                      style={{ color: accent }}
                    >
                      {service.number}
                    </span>
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center border border-white/15"
                      style={{ backgroundColor: `${accent}22`, color: accent }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.05]">
                    {service.title}
                  </h2>
                  <p className="font-editorial italic text-2xl sm:text-3xl" style={{ color: accent }}>
                    {service.subtitle}
                  </p>
                  <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">
                    {service.description}
                  </p>
                  {service.idealFor && (
                    <p className="text-sm text-zinc-400">
                      <strong className="text-white">Best suited for:</strong> {service.idealFor}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <div className="px-5 py-3 rounded-2xl bg-white/[0.04] border border-white/10">
                      <div className="font-mono text-[10px] uppercase text-zinc-400">
                        {service.billingType}
                      </div>
                      <div className="font-display text-xl font-bold text-white">
                        {service.startingPrice}
                      </div>
                    </div>
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      className="inline-flex items-center gap-2 px-7 py-4 rounded-full text-black font-bold text-sm transition-transform hover:scale-105"
                      style={{ backgroundColor: accent }}
                    >
                      Book This Service <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className={`lg:col-span-6 ${isEven ? "lg:order-1" : ""}`}>
                  <TiltCard
                    accent={`${accent}32`}
                    maxTilt={6}
                    className="rounded-[2rem] bg-[#0c0c12] border border-white/10 p-7 sm:p-9"
                  >
                    <div
                      className="font-mono text-xs uppercase tracking-[0.24em] mb-5"
                      style={{ color: accent }}
                    >
                      // Exact Deliverables
                    </div>
                    <ul className="space-y-3.5">
                      {(service.deliverables || []).map((d) => (
                        <li key={d} className="flex items-start gap-3 text-sm sm:text-base text-zinc-100">
                          <CheckCircle2
                            className="w-5 h-5 shrink-0 mt-0.5"
                            style={{ color: accent }}
                          />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </TiltCard>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* ₹199/mo Maintenance Rotating Conic Banner */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#060609] border-t border-white/[0.08]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="font-mono text-xs uppercase tracking-[0.26em] text-emerald-400 mb-3">
              Standard Care Plan
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
              Inside Your{" "}
              <span className="font-editorial italic font-normal text-emerald-400">
                ₹{settings.defaultMonthlyMaintenance || 199}/month maintenance.
              </span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MAINTENANCE_INCLUDED.map((item, i) => (
              <TiltCard
                key={item}
                accent="rgba(16,185,129,0.22)"
                maxTilt={6}
                className="rounded-2xl bg-[#0d0d12] border border-emerald-400/20 p-5"
              >
                <span className="font-mono text-xs font-bold text-emerald-400">
                  0{i + 1}
                </span>
                <p className="text-sm text-zinc-200 leading-relaxed mt-2">{item}</p>
              </TiltCard>
            ))}
          </div>

          {/* Tech Stack */}
          <div className="mt-20">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-amber-400 mb-6 justify-center">
              <Cpu className="w-4 h-4" /> Production Engineering Stack
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TECH_STACK.map((t) => (
                <div
                  key={t.name}
                  className="rounded-2xl bg-[#0d0d12] border border-white/10 p-4 text-center hover:border-amber-400/40 transition-colors"
                >
                  <div className="font-bold text-white text-sm">{t.name}</div>
                  <div className="font-mono text-[11px] text-zinc-400 mt-0.5">{t.role}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </PageTransition>
  );
}
