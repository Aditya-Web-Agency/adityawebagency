import { Link } from "react-router-dom";
import { GraduationCap, Award, ArrowRight } from "lucide-react";
import { SubtitleHeader, Reveal } from "../animations/SubtitleReveal";

export default function TrustStrip() {
  return (
    <section className="py-16 sm:py-24 bg-[#070709]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SubtitleHeader
          align="center"
          eyebrow="VERIFIED CREDENTIALS"
          title="Engineered & Certified at the"
          accentWord="Highest Standard."
          className="mb-12"
        />

        <div className="grid lg:grid-cols-2 gap-6">
          <Reveal delay={0.05}>
          <div className="group h-full rounded-2xl bg-[#101016] border border-amber-400/25 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/55">
            <div className="bg-black p-3 border-b border-white/[0.07] overflow-hidden">
              <img
                src="https://res.cloudinary.com/fcdcgffw/image/upload/v1798215195/aditya-web-agency/about/iit-roorkee-certificate.jpg"
                alt="IIT Roorkee Full Stack Certification"
                loading="lazy"
                className="w-full h-60 sm:h-64 object-contain transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-amber-400 mb-1">
                  <GraduationCap className="w-4 h-4" />
                  IIT Roorkee · iHUB DivyaSampark
                </div>
                <h3 className="font-display text-xl font-bold text-white">
                  Full Stack Engineering Certified
                </h3>
                <div className="font-mono text-[11px] text-zinc-400 mt-1">
                  ID: IPTIH26060244 · 24 Jun 2026
                </div>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:underline shrink-0"
              >
                View Full Details <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          </Reveal>

          <Reveal delay={0.14}>
          <div className="group h-full rounded-2xl bg-[#101016] border border-emerald-400/25 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/55">
            <div className="bg-black p-3 border-b border-white/[0.07] overflow-hidden">
              <img
                src="https://res.cloudinary.com/fcdcgffw/image/upload/v1798215196/aditya-web-agency/about/iwa-certificate.png"
                alt="International Web Awards Certificate"
                loading="lazy"
                className="w-full h-60 sm:h-64 object-contain transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-emerald-400 mb-1">
                  <Award className="w-4 h-4" />
                  International Web Awards (IWA)
                </div>
                <h3 className="font-display text-xl font-bold text-white">
                  Certified Awards Web Developer
                </h3>
                <div className="font-mono text-[11px] text-zinc-400 mt-1">
                  No: IWA-AB-87421 · 18 May 2024
                </div>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:underline shrink-0"
              >
                About Aditya <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
