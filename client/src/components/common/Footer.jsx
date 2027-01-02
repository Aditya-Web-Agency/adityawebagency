import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Lock, ArrowUpRight } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useSiteData } from "../../context/SiteDataContext";

export default function Footer() {
  const { settings, addons } = useSiteData();
  const basePrice = Number(settings.startingPrice ?? 6500);
  const fixedMaint = Number(settings.defaultMonthlyMaintenance ?? 199);
  const dynamicCaps = [
    { label: "Custom Websites", price: `₹${basePrice.toLocaleString("en-IN")}+`, to: "/services#website-development" },
    { label: "Monthly Care", price: `₹${fixedMaint}/mo`, to: "/services#website-management" },
    ...(addons || [])
      .filter((a) => a.active !== false)
      .slice(0, 4)
      .map((a) => ({
        label: a.label.split("(")[0].trim().slice(0, 18),
        price:
          a.kind === "monthly"
            ? `₹${Number(a.price).toLocaleString("en-IN")}/mo`
            : `+₹${Number(a.price).toLocaleString("en-IN")}`,
        to: "/pricing",
      })),
  ];
  const phoneClean = String(settings.phone || "+91 9476477956").replace(/\s+/g, "");
  const contactEmail = String(settings.email || "contact@adityawebagency.in").trim();
  const waNum = String(settings.whatsapp || "919476477956").replace(/[^0-9]/g, "");

  return (
    <footer className="relative bg-black border-t border-white/[0.08] overflow-hidden">
      {/* Subtle sprocket top trim */}
      <div className="h-1.5 w-full sprocket-strip opacity-25" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-24 sm:pb-10 relative z-10">
        {/* Giant Editorial Wordmark */}
        <div className="pb-10 sm:pb-12 border-b border-white/[0.08] flex flex-col lg:flex-row lg:items-end items-center text-center lg:text-left justify-between gap-5 sm:gap-6">
          <div
            className="font-display font-black uppercase tracking-[-0.04em] leading-[0.9] text-[#F7F5EF]"
            style={{ fontSize: "clamp(2.5rem, 7.6vw, 6.8rem)" }}
          >
            ADITYA{" "}
            <span className="font-editorial italic font-normal lowercase text-amber-400 tracking-normal">
              web agency.
            </span>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm shrink-0 self-center lg:self-end transition-transform hover:scale-105"
          >
            Book Free Call <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Clean directory: balanced 2-col links + carded Studio Desk on mobile, 4-col on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-5 gap-y-8 sm:gap-x-8 lg:gap-8 py-10 sm:py-12">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4 flex flex-col items-center text-center sm:items-start sm:text-left">
            <BrandLogo />
            <p className="mt-4 text-sm text-zinc-400 leading-relaxed max-w-sm">
              Hand-coded cinematic websites starting{" "}
              <strong className="text-white">
                ₹{Number(settings.startingPrice || 6500).toLocaleString("en-IN")}
              </strong>
              , full care at{" "}
              <strong className="text-emerald-400">
                ₹{settings.defaultMonthlyMaintenance || 199}/mo
              </strong>
              , Local SEO &amp; Google Business Profile management.
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-5">
              {settings.socials?.instagram && (
                <a
                  href={settings.socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-full border border-pink-400/30 bg-pink-500/10 text-xs font-medium text-pink-300 hover:bg-pink-500/20 transition-colors"
                >
                  Instagram
                </a>
              )}
              {settings.socials?.facebook && (
                <a
                  href={settings.socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-full border border-blue-400/30 bg-blue-500/10 text-xs font-medium text-blue-300 hover:bg-blue-500/20 transition-colors"
                >
                  Facebook
                </a>
              )}
              {settings.socials?.linkedin && (
                <a
                  href={settings.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.02] text-xs font-medium text-zinc-300 hover:border-amber-400/50 hover:text-amber-300 transition-colors"
                >
                  LinkedIn
                </a>
              )}
              {settings.socials?.github && (
                <a
                  href={settings.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.02] text-xs font-medium text-zinc-300 hover:border-amber-400/50 hover:text-amber-300 transition-colors"
                >
                  GitHub
                </a>
              )}
              <a
                href={`https://wa.me/${waNum}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Navigate */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-amber-400 mb-3.5 sm:mb-4 pb-2 border-b border-white/[0.07]">
              Navigate
            </h3>
            <ul className="space-y-2.5 text-[13px] sm:text-sm text-zinc-300">
              {[
                { label: "Home", to: "/" },
                { label: "Services", to: "/services" },
                { label: "Works Archive", to: "/works" },
                { label: "Pricing", to: "/pricing" },
                { label: "About", to: "/about" },
                { label: "Contact", to: "/contact" },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-block py-0.5 hover:text-amber-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Capabilities */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-amber-400 mb-3.5 sm:mb-4 pb-2 border-b border-white/[0.07]">
              Capabilities
            </h3>
            <ul className="space-y-2.5 text-[13px] sm:text-sm text-zinc-300">
              {dynamicCaps.map((cap, idx) => (
                <li key={`${cap.label}-${idx}`}>
                  <Link
                    to={cap.to}
                    className="group flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2 py-0.5 hover:text-amber-300 transition-colors"
                  >
                    <span className="leading-snug">{cap.label}</span>
                    <span className="font-mono text-[10.5px] sm:text-[11px] text-zinc-500 group-hover:text-amber-400/80 whitespace-nowrap">
                      {cap.price}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Studio Desk */}
          <div className="col-span-2 lg:col-span-3 rounded-2xl bg-white/[0.025] border border-white/[0.08] p-4 sm:p-5 lg:p-0 lg:bg-transparent lg:border-0 lg:rounded-none">
            <h3 className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-amber-400 mb-3.5 sm:mb-4 pb-2 border-b border-white/[0.07]">
              Studio Desk
            </h3>
            <ul className="space-y-3 text-sm text-zinc-300">
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 text-amber-400" />
                </span>
                <a href={`tel:${phoneClean}`} className="hover:text-white font-medium">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center shrink-0">
                  <Mail className="w-3.5 h-3.5 text-amber-400" />
                </span>
                <a href={`mailto:${contactEmail}`} className="hover:text-white break-all">
                  {contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                </span>
                <span className="text-zinc-400 leading-relaxed text-[13px] sm:text-sm">
                  {settings.address}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3.5 sm:gap-4 text-xs text-zinc-500 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()} {settings.agencyName} (
            <a href="https://adityawebagency.in" className="text-zinc-400 hover:text-amber-300 transition-colors">
              adityawebagency.in
            </a>
            ). Serving Midnapore, Kolkata, West Bengal &amp; India.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link to="/terms" className="hover:text-zinc-300 transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-zinc-300 transition-colors">Privacy</Link>
            <Link to="/refund" className="hover:text-zinc-300 transition-colors">Refund</Link>
            <Link to="/admin" className="inline-flex items-center gap-1 hover:text-amber-300 transition-colors">
              <Lock className="w-3 h-3" /> Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
