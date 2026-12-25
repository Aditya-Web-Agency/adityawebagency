import { Link } from "react-router-dom";

export default function BrandLogo({ compact = false, to = "/", size = "md" }) {
  const isSmall = size === "sm";

  return (
    <Link
      to={to}
      className="group inline-flex max-w-full min-w-0 items-center gap-2.5 sm:gap-3 focus:outline-none whitespace-nowrap"
    >
      <div
        className={`relative rounded-xl bg-[#070709] border border-amber-400/35 overflow-hidden shadow-[0_0_16px_rgba(245,158,11,0.16)] transition-all duration-300 group-hover:scale-105 group-hover:border-amber-400/75 group-hover:shadow-[0_0_22px_rgba(245,158,11,0.34)] shrink-0 ${
          isSmall ? "w-9 h-9" : "w-10 h-10"
        }`}
      >
        <img
          src="https://res.cloudinary.com/fcdcgffw/image/upload/v1798215197/aditya-web-agency/brand/awa-logo.png"
          alt="Aditya Web Agency Logo"
          className="w-full h-full object-contain p-[1px]"
        />
      </div>
      {!compact && (
        <div className="flex flex-col justify-center gap-[3px] min-w-0 leading-none">
          <div
            className={`font-display font-bold tracking-tight text-[#F7F5EF] group-hover:text-white transition-colors truncate ${
              isSmall ? "text-[14px] sm:text-[15px]" : "text-sm sm:text-base"
            }`}
          >
            Aditya <span className="text-amber-400">Web Agency</span>
          </div>
          <div className="hidden min-[360px]:block font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.15em] text-zinc-400">
            Web · Care · SEO · Social
          </div>
        </div>
      )}
    </Link>
  );
}
