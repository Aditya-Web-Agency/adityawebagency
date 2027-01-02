import { useState } from "react";
import {
  GraduationCap,
  Award,
  CheckCircle2,
  Copy,
  Check,
  Maximize2,
  X,
  ExternalLink,
  Code2,
  Server,
  Cloud,
  TrendingUp,
  MapPin,
  ArrowUpRight,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import PageTransition from "../components/animations/PageTransition";
import CinemaMasthead from "../components/animations/CinemaMasthead";
import TiltCard from "../components/animations/TiltCard";
import { SubtitleHeader } from "../components/animations/SubtitleReveal";
import { CircleRevealFrame, OrbitalTextRing } from "../components/animations/CircleEffects";
import CtaBanner from "../components/home/CtaBanner";
import { useSiteData } from "../context/SiteDataContext";

const JOURNEY = [
  {
    year: "2023",
    title: "Started in Midnapore",
    desc: "Began freelancing independently, hand-coding custom websites for local cafes, salons, and shops instead of using slow templates.",
    accent: "#f59e0b",
  },
  {
    year: "May 2024",
    title: "IWA Certified Awards Web Developer",
    desc: "Awarded Excellence by the International Web Awards (Certificate No: IWA-AB-87421) for animation, structure, and interactive execution.",
    accent: "#10b981",
  },
  {
    year: "2024–2025",
    title: "Scaled to 30+ Real Businesses",
    desc: "Built live production platforms including Powerplay Turf booking, Medipath diagnostic portal, Biswajit Gym tracking, Eccopulps B2B, Salon 88 & 7+ cafes.",
    accent: "#38bdf8",
  },
  {
    year: "Jun 2026",
    title: "IIT Roorkee Full Stack Certification",
    desc: "Completed the Professional Certification Program in Computer Science Engineering (Full Stack Web Development) from iHUB DivyaSampark, IIT Roorkee (ID: IPTIH26060244).",
    accent: "#fbbf24",
  },
  {
    year: "Today",
    title: "Aditya Web Agency",
    desc: "Operating as a structured digital agency with clear modular pricing (₹6,500 frontend, +₹5,000 server, ₹199/mo fixed care, SEO, GBP & Instagram handling).",
    accent: "#ec4899",
  },
];

const SKILL_GROUPS = [
  {
    title: "Frontend & Motion Craft",
    icon: Code2,
    accent: "#f59e0b",
    skills: ["React.js", "Vite", "Tailwind CSS v4", "GSAP ScrollTrigger", "Framer Motion", "Lenis Smooth Scroll", "Responsive Mobile UI"],
  },
  {
    title: "Backend & Data Systems",
    icon: Server,
    accent: "#38bdf8",
    skills: ["Node.js", "Express.js", "MongoDB Atlas", "REST API Design", "JWT Authentication", "AES-256 Encryption", "Admin Dashboards"],
  },
  {
    title: "Cloud, Media & Payments",
    icon: Cloud,
    accent: "#10b981",
    skills: ["Vercel", "Render", "GitHub", "Cloudinary CDN", "Razorpay Gateway", "PhonePe / UPI Checkout", "Domain & SSL Setup"],
  },
  {
    title: "SEO & Digital Growth",
    icon: TrendingUp,
    accent: "#ec4899",
    skills: ["On-Site Technical SEO", "JSON-LD Schema", "Google Search Console", "Core Web Vitals", "Google Business Profile", "Instagram Posts & Reels"],
  },
];

const PROMISES = [
  {
    icon: UserCheck,
    title: "Direct Founder Accountability",
    desc: "No junior hand-offs or vanishing freelancers. You speak directly with Aditya from discovery call to launch and ongoing support.",
  },
  {
    icon: Code2,
    title: "100% Hand-Coded Engineering",
    desc: "Zero bloated WordPress or Wix templates — clean MERN code backed by formal IIT Roorkee full-stack training.",
  },
  {
    icon: Sparkles,
    title: "Cinema + Readability Balance",
    desc: "Movie-grade GSAP motion, subtitle bars, and circular wipes designed so visitors actually read every detail effortlessly.",
  },
  {
    icon: ShieldCheck,
    title: "Fixed ₹199/mo Long-Term Care",
    desc: "We don't disappear after launch. Fixed ₹199/month maintenance keeps your website fast, updated, and secure.",
  },
];

export default function AboutPage() {
  const { settings } = useSiteData();
  const [copiedId, setCopiedId] = useState("");
  const [lightbox, setLightbox] = useState(null); // { src, title, subtitle }

  const phoneClean = String(settings.phone || "+91 9476477956").replace(/\s+/g, "");

  const copyId = async (key, val) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedId(key);
      setTimeout(() => setCopiedId(""), 1800);
    } catch {
      // ignore
    }
  };

  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Aditya Bhakat",
    jobTitle: "Founder & Lead Full Stack Web Developer",
    url: "https://adityawebagency.in/about",
    image:
      "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215193/aditya-web-agency/about/aditya-bhakat-dp.jpg",
    worksFor: {
      "@type": "ProfessionalService",
      name: "Aditya Web Agency",
      url: "https://adityawebagency.in/",
    },
    homeLocation: {
      "@type": "Place",
      name: "Midnapore, West Bengal, India",
    },
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        name: "Full Stack Web Development Certification",
        credentialCategory: "Professional Certification",
        recognizedBy: {
          "@type": "Organization",
          name: "iHUB DivyaSampark, IIT Roorkee & Intellipaat",
        },
        identifier: "IPTIH26060244",
      },
      {
        "@type": "EducationalOccupationalCredential",
        name: "Certified Awards Web Developer — Lead Developer",
        credentialCategory: "Industry Certification",
        recognizedBy: {
          "@type": "Organization",
          name: "International Web Awards (IWA)",
        },
        identifier: "IWA-AB-87421",
      },
    ],
    sameAs: [
      "https://www.instagram.com/adityawebagency/",
      "https://www.facebook.com/profile.php?id=61598142790724",
      "https://www.linkedin.com/in/aditya-bhakat-anshu/",
      "https://github.com/Bhakat-Aditya",
    ],
  };

  return (
    <PageTransition>
      <SeoHead
        title="About Aditya Bhakat — IIT Roorkee & IWA Certified Web Developer | Aditya Web Agency"
        description="Meet Aditya Bhakat, Founder of Aditya Web Agency (adityawebagency.in) in Midnapore, West Bengal. Certified by IIT Roorkee (iHUB DivyaSampark, IPTIH26060244) & International Web Awards (IWA-AB-87421)."
        path="/about"
        keywords="Aditya Bhakat, Aditya Web Agency founder, IIT Roorkee certified web developer Midnapore, full stack developer West Bengal, adityawebagency.in"
        image="https://res.cloudinary.com/fcdcgffw/image/upload/v1798215193/aditya-web-agency/about/aditya-bhakat-dp.jpg"
        schemas={aboutSchema}
      />

      <CinemaMasthead
        reel="REEL 05 // ABOUT & QUALIFICATIONS"
        title="Meet Aditya Bhakat —"
        accentWord="Certified Lead Dev."
        subtitle="IIT Roorkee (iHUB DivyaSampark) certified Full Stack Engineer and International Web Awards certified developer — building cinematic, ultra-readable websites from Midnapore for businesses across India."
        ringText="ADITYA BHAKAT · IIT ROORKEE · IWA · "
      />

      {/* SCENE 01: FOUNDER PORTRAIT & MANIFESTO */}
      <section className="py-16 sm:py-24 bg-[#070709] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Portrait */}
          <div className="lg:col-span-5 relative flex justify-center">
            <CircleRevealFrame className="relative w-full max-w-md rounded-[2.2rem] overflow-hidden border border-amber-400/25 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
              <img
                src="https://res.cloudinary.com/fcdcgffw/image/upload/v1798215193/aditya-web-agency/about/aditya-bhakat-dp.jpg"
                alt="Aditya Bhakat — Founder & Lead Full Stack Developer"
                className="w-full aspect-[4/5] object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />

              {/* Film reticle corners */}
              <span className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-400/70 rounded-tl-md" />
              <span className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-400/70 rounded-tr-md" />

              {/* Portrait subtitle nameplate */}
              <div className="absolute bottom-5 inset-x-5 subtitle-glass p-4 rounded-2xl border-l-4 border-l-amber-400">
                <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-amber-400">
                  Founder · Full Stack Developer
                </div>
                <div className="font-display text-2xl font-bold text-white mt-0.5">
                  Aditya Bhakat
                </div>
                <div className="text-xs text-zinc-300 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Midnapore, West Bengal 721101
                </div>
              </div>
            </CircleRevealFrame>

            {/* Rotating verified orbital seal */}
            <div className="hidden sm:block absolute -top-8 -right-4 pointer-events-none">
              <OrbitalTextRing
                text="IIT ROORKEE · CERTIFIED 2026 · FULL STACK · "
                size={132}
                color="#fbbf24"
                speed="slow"
              >
                <div className="w-14 h-14 rounded-full bg-black border border-amber-400/50 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-xs font-black text-amber-400 leading-none">
                    IIT-R
                  </span>
                  <span className="font-mono text-[7px] text-zinc-400 uppercase mt-0.5">
                    Verified
                  </span>
                </div>
              </OrbitalTextRing>
            </div>
          </div>

          {/* Manifesto & Personal Intro */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 font-mono text-[11px] uppercase tracking-[0.22em] text-amber-300">
              Scene 01 // Who I Am
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.06] tracking-tight">
              One Engineer.{" "}
              <span className="font-editorial italic font-normal text-amber-400">
                Complete Accountability.
              </span>
            </h2>

            <p className="text-base sm:text-lg text-zinc-200 leading-relaxed">
              Hi, I’m <strong className="text-white">Aditya Bhakat</strong> — the founder, designer, and full-stack engineer behind <strong className="text-white">Aditya Web Agency</strong>. What began as solo freelancing in Midnapore has grown into a focused agency serving 30+ real local and growing businesses across West Bengal and India.
            </p>

            <p className="text-base text-zinc-300 leading-relaxed">
              I combine <strong className="text-white">formal Computer Science & Full Stack engineering training from IIT Roorkee (iHUB DivyaSampark)</strong> with hands-on motion craft recognized by the <strong className="text-white">International Web Awards</strong> — so your business gets a website that looks unforgettable <em>and</em> converts real customers.
            </p>

            {/* Signature Movie Subtitle Quote */}
            <blockquote className="subtitle-glass rounded-2xl p-5 border-l-4 border-l-amber-400">
              <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-amber-400 mb-1.5">
                [PERSONAL PHILOSOPHY]
              </div>
              <p className="text-base sm:text-lg text-white italic leading-relaxed">
                “I don't use slow, clunky drag-and-drop templates. Every website I build is hand-coded from scratch — fast, secure, easy to read, and built to make your business look like the strongest choice in your city.”
              </p>
            </blockquote>

            {/* Quick Qualification Badges */}
            <div className="grid sm:grid-cols-3 gap-3 pt-1">
              <div className="rounded-2xl bg-[#0d0d13] border border-amber-400/25 p-4">
                <div className="font-display text-2xl font-bold text-amber-400">IIT-R</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 mt-0.5">
                  iHUB Certified · 2026
                </div>
              </div>
              <div className="rounded-2xl bg-[#0d0d13] border border-emerald-400/25 p-4">
                <div className="font-display text-2xl font-bold text-emerald-400">IWA</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 mt-0.5">
                  Lead Dev Award · 2024
                </div>
              </div>
              <div className="rounded-2xl bg-[#0d0d13] border border-white/15 p-4">
                <div className="font-display text-2xl font-bold text-white">30+</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 mt-0.5">
                  Live Websites Shipped
                </div>
              </div>
            </div>

            {/* Social & Direct Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={`tel:${phoneClean}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm transition-transform hover:scale-105"
              >
                <Phone className="w-4 h-4" /> Call Me Directly
              </a>
              {settings.socials?.instagram && (
                <a
                  href={settings.socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-pink-400/35 bg-pink-500/10 hover:bg-pink-500/20 text-pink-200 text-sm font-semibold transition-colors"
                >
                  Instagram <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {settings.socials?.facebook && (
                <a
                  href={settings.socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-blue-400/35 bg-blue-500/10 hover:bg-blue-500/20 text-blue-200 text-sm font-semibold transition-colors"
                >
                  Facebook <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {settings.socials?.linkedin && (
                <a
                  href={settings.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-amber-400 text-white text-sm font-semibold transition-colors"
                >
                  LinkedIn <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {settings.socials?.github && (
                <a
                  href={settings.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-amber-400 text-white text-sm font-semibold transition-colors"
                >
                  GitHub <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 02: FLAGSHIP IIT ROORKEE QUALIFICATION */}
      <section className="py-16 sm:py-24 bg-[#0b0b10] border-y border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SubtitleHeader
            eyebrow="SCENE 02 // PRIMARY QUALIFICATION"
            title="Certified by"
            accentWord="IIT Roorkee."
            subtitle="Official Certificate of Completion from iHUB DivyaSampark at Indian Institute of Technology Roorkee — a joint initiative of Dept. of Science & Technology (Govt. of India) and IIT Roorkee, in association with Intellipaat."
            className="mb-14"
          />

          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Interactive Certificate Display */}
            <div className="lg:col-span-6">
              <TiltCard
                accent="rgba(245, 158, 11, 0.25)"
                maxTilt={6}
                className="rounded-[2rem] bg-[#0c0c12] border border-amber-400/30 p-3 sm:p-4 cursor-pointer group"
                onClick={() =>
                  setLightbox({
                    src: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215195/aditya-web-agency/about/iit-roorkee-certificate.jpg",
                    title: "IIT Roorkee — Full Stack Web Development Certification",
                    subtitle: "Certificate ID: IPTIH26060244 · Issued 24-Jun-2026 · Verify at tih.iitr.ac.in",
                  })
                }
              >
                <div className="relative rounded-[1.4rem] overflow-hidden bg-white">
                  <img
                    src="https://res.cloudinary.com/fcdcgffw/image/upload/v1798215195/aditya-web-agency/about/iit-roorkee-certificate.jpg"
                    alt="IIT Roorkee Certificate of Completion — Aditya Bhakat — Full Stack Web Development"
                    loading="lazy"
                    className="w-full h-auto object-contain"
                  />
                  <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/80 text-white text-xs font-mono flex items-center gap-1.5 opacity-90 group-hover:bg-amber-400 group-hover:text-black transition-colors">
                    <Maximize2 className="w-3.5 h-3.5" /> View Full Certificate
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* Verified Credential Sheet */}
            <div className="lg:col-span-6 space-y-6">
              <div className="rounded-[2rem] bg-[#0c0c12] border border-white/10 p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-400 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-400">
                      Verified Credential #01
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                      Computer Science & Full Stack Engineering
                    </h3>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  <strong>Professional Certification Program in Computer Science Engineering with Specialization in Full Stack Web Development</strong> — conducted by{" "}
                  <strong className="text-amber-300">iHUB DivyaSampark at Indian Institute of Technology Roorkee</strong> in association with Intellipaat.
                </p>

                <dl className="grid sm:grid-cols-2 gap-3 text-sm pt-2">
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                    <dt className="font-mono text-[10px] uppercase text-zinc-500">Issued To</dt>
                    <dd className="font-semibold text-white mt-0.5">Aditya Bhakat</dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                    <dt className="font-mono text-[10px] uppercase text-zinc-500">Issued Date</dt>
                    <dd className="font-semibold text-white mt-0.5">24 Jun 2026</dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07] sm:col-span-2 flex items-center justify-between gap-2">
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-zinc-500">
                        Certificate ID
                      </dt>
                      <dd className="font-mono font-bold text-amber-300 mt-0.5">
                        IPTIH26060244
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyId("iitr", "IPTIH26060244")}
                      className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-amber-400 hover:text-black text-zinc-200 text-xs font-mono flex items-center gap-1.5 transition-colors"
                    >
                      {copiedId === "iitr" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === "iitr" ? "Copied" : "Copy ID"}
                    </button>
                  </div>
                </dl>

                <div className="text-xs text-zinc-400 space-y-1 pt-2 border-t border-white/[0.07]">
                  <div>
                    <strong className="text-zinc-200">Signed by:</strong> Manish Anand (CEO, iHUB IIT Roorkee) · Dr. Balasubramanian R (Course Coordinator, iHUB IIT Roorkee) · Diwakar Chittora (CEO, Intellipaat)
                  </div>
                </div>

                <a
                  href="https://tih.iitr.ac.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Verify at tih.iitr.ac.in <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 03: INTERNATIONAL WEB AWARDS QUALIFICATION */}
      <section className="py-24 sm:py-32 bg-[#030304] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
              <div className="rounded-[2rem] bg-[#0c0c12] border border-emerald-400/20 p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-400">
                      Verified Credential #02
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                      Certified Awards Web Developer
                    </h3>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  <strong>Award of Excellence</strong> granted to <strong className="text-white">Aditya Bhakat (Lead Developer)</strong> by{" "}
                  <strong className="text-emerald-300">The Academy of Web Awards & Innovation — International Web Awards (IWA)</strong> for proficiency in design, animation, structure, and execution of interactive websites.
                </p>

                <dl className="grid sm:grid-cols-2 gap-3 text-sm pt-2">
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                    <dt className="font-mono text-[10px] uppercase text-zinc-500">Designation</dt>
                    <dd className="font-semibold text-white mt-0.5">Lead Developer</dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                    <dt className="font-mono text-[10px] uppercase text-zinc-500">Issued Date</dt>
                    <dd className="font-semibold text-white mt-0.5">18 May 2024</dd>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07] sm:col-span-2 flex items-center justify-between gap-2">
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-zinc-500">
                        Certificate No.
                      </dt>
                      <dd className="font-mono font-bold text-emerald-300 mt-0.5">
                        IWA-AB-87421
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyId("iwa", "IWA-AB-87421")}
                      className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-emerald-400 hover:text-black text-zinc-200 text-xs font-mono flex items-center gap-1.5 transition-colors"
                    >
                      {copiedId === "iwa" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === "iwa" ? "Copied" : "Copy No."}
                    </button>
                  </div>
                </dl>

                <ul className="space-y-2 pt-2 border-t border-white/[0.07] text-sm text-zinc-200">
                  {[
                    "High-performance scroll choreography & micro-interactions",
                    "Structurally sound, mobile-responsive interface design",
                    "Interactive execution balancing motion with readability",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <TiltCard
                accent="rgba(16, 185, 129, 0.25)"
                maxTilt={6}
                className="rounded-[2rem] bg-[#0c0c12] border border-emerald-400/30 p-3 sm:p-4 cursor-pointer group"
                onClick={() =>
                  setLightbox({
                    src: "https://res.cloudinary.com/fcdcgffw/image/upload/v1798215196/aditya-web-agency/about/iwa-certificate.png",
                    title: "International Web Awards — Certified Awards Web Developer",
                    subtitle: "Certificate No: IWA-AB-87421 · Issued 18 May 2024",
                  })
                }
              >
                <div className="relative rounded-[1.4rem] overflow-hidden bg-black">
                  <img
                    src="https://res.cloudinary.com/fcdcgffw/image/upload/v1798215196/aditya-web-agency/about/iwa-certificate.png"
                    alt="International Web Awards Certificate — Aditya Bhakat"
                    loading="lazy"
                    className="w-full h-auto object-contain"
                  />
                  <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/80 text-white text-xs font-mono flex items-center gap-1.5 group-hover:bg-emerald-400 group-hover:text-black transition-colors">
                    <Maximize2 className="w-3.5 h-3.5" /> View Full Certificate
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 04: PERSONAL JOURNEY TIMELINE */}
      <section className="py-16 sm:py-24 bg-[#0b0b10] border-y border-white/[0.08]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <SubtitleHeader
            align="center"
            eyebrow="SCENE 04 // THE JOURNEY"
            title="How I Built"
            accentWord="My Craft."
            subtitle="From first Midnapore client to formal IIT Roorkee qualification and launching a full-service web agency."
            className="mb-16"
          />

          <div className="journey-spine relative">
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-[18px] md:left-1/2 md:-translate-x-1/2 w-[2px] bg-white/[0.08]"
            >
              <div
                className="journey-laser w-full h-full origin-top"
                style={{
                  background: "linear-gradient(to bottom, #f59e0b, #10b981, #38bdf8, #fbbf24, #ec4899)",
                }}
              />
            </div>

            <div className="space-y-10">
              {JOURNEY.map((j, i) => {
                const isEven = i % 2 === 0;
                return (
                  <div
                    key={j.year}
                    className={`journey-row relative flex items-center ${
                      isEven ? "md:flex-row-reverse" : "md:flex-row"
                    }`}
                  >
                    <div
                      className="absolute left-[18px] md:left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-black border-[3px] z-10"
                      style={{ borderColor: j.accent, boxShadow: `0 0 18px ${j.accent}88` }}
                    />
                    <div
                      className={`w-full pl-12 md:pl-0 md:w-1/2 ${
                        isEven ? "md:pr-12 md:text-right" : "md:pl-12"
                      }`}
                    >
                      <div className="rounded-3xl bg-[#0d0d13] border border-white/10 p-6 hover:border-white/25 transition-colors">
                        <span
                          className="font-mono text-xs font-bold uppercase tracking-[0.22em]"
                          style={{ color: j.accent }}
                        >
                          {j.year}
                        </span>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-1.5">
                          {j.title}
                        </h3>
                        <p className="text-sm text-zinc-300 leading-relaxed mt-2">
                          {j.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 05: TECHNICAL EXPERTISE MATRIX */}
      <section className="py-24 bg-[#030304]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SubtitleHeader
            align="center"
            eyebrow="SCENE 05 // TECHNICAL ARSENAL"
            title="Skills & Stack I"
            accentWord="Ship In Production."
            className="mb-14"
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SKILL_GROUPS.map((group) => {
              const Icon = group.icon;
              return (
                <TiltCard
                  key={group.title}
                  accent={`${group.accent}2c`}
                  maxTilt={6}
                  className="rounded-3xl bg-[#0c0c12] border border-white/10 p-6"
                >
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center mb-5 border border-white/10"
                    style={{ backgroundColor: `${group.accent}1f`, color: group.accent }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mb-4">
                    {group.title}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.07] font-mono text-[11px] text-zinc-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </TiltCard>
              );
            })}
          </div>

          {/* Why Work Directly With Me */}
          <div className="mt-20 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROMISES.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="rounded-2xl bg-[#0b0b10] border border-white/[0.08] p-6 space-y-3"
                >
                  <Icon className="w-5 h-5 text-amber-400" />
                  <h4 className="font-bold text-white text-base">{p.title}</h4>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{p.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Cities */}
          <div className="mt-20 text-center">
            <div className="font-mono text-xs uppercase tracking-[0.26em] text-amber-400 mb-4">
              Serving Clients Across West Bengal & India
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {(settings.cities || []).map((city) => (
                <span
                  key={city}
                  className="px-4 py-2 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-300 font-mono text-xs uppercase tracking-wider"
                >
                  📍 {city}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />

      {/* Fullscreen Certificate Lightbox Modal */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[90] bg-black/90 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-3xl bg-[#0e0e14] border border-white/15 overflow-hidden shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close certificate preview"
              className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-black/80 border border-white/20 text-white flex items-center justify-center hover:bg-amber-400 hover:text-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              className="w-full max-h-[75vh] object-contain bg-black p-2"
            />
            <div className="p-5 border-t border-white/10">
              <div className="font-bold text-white">{lightbox.title}</div>
              <div className="text-xs font-mono text-amber-400 mt-1">{lightbox.subtitle}</div>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
