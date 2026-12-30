import { Link } from "react-router-dom";
import { ArrowUpRight, PhoneCall } from "lucide-react";
import { useSiteData } from "../../context/SiteDataContext";
import { formatINR } from "../../services/api";

export default function CtaBanner() {
  const { settings } = useSiteData();
  const waNum = String(settings.whatsapp || "919476477956").replace(/[^0-9]/g, "");
  const basePrice = Number(settings.startingPrice ?? 6500);
  const fixedMaint = Number(settings.defaultMonthlyMaintenance ?? 199);

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#070709] border-t border-white/[0.08]">
      <div className="max-w-5xl mx-auto rounded-3xl bg-[#101016] border border-amber-400/25 p-8 sm:p-14 text-center">
        <span className="inline-block px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 font-mono text-[11px] uppercase tracking-wider text-amber-300 mb-5">
          Free Consultation
        </span>
        <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
          Ready to Build Your{" "}
          <span className="font-editorial italic font-normal text-amber-400">
            Website?
          </span>
        </h2>
        <p className="mt-4 text-sm sm:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed">
          Frontend starts at <strong className="text-white">{formatINR(basePrice)}</strong> + fixed{" "}
          <strong className="text-emerald-400">{formatINR(fixedMaint)}/mo maintenance</strong>. Add server,
          payments, one-time SEO, Google Profile, or Instagram handling anytime.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-bold text-sm transition-colors"
          >
            Start Your Project <ArrowUpRight className="w-4 h-4" />
          </Link>
          <a
            href={`https://wa.me/${waNum}?text=${encodeURIComponent(
              "Hello Aditya Web Agency! I'd like to discuss a website."
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 hover:bg-emerald-500/25 text-emerald-300 font-bold text-sm transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
