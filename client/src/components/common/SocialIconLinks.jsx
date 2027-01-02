export default function SocialIconLinks({
  socials = {},
  whatsappUrl = "",
  align = "start",
  size = "md",
}) {
  const dimClass = size === "lg" ? "w-11 h-11 rounded-full" : "w-9 h-9 rounded-xl";
  const iconClass = size === "lg" ? "w-5 h-5" : "w-4 h-4";
  const alignClass =
    align === "center"
      ? "justify-center"
      : align === "center-sm-start"
      ? "justify-center sm:justify-start"
      : "justify-start";

  const items = [
    socials?.instagram && {
      id: "instagram",
      label: "Instagram",
      href: socials.instagram,
      style:
        "border-pink-400/35 bg-pink-500/10 text-pink-300 hover:bg-pink-500/20 hover:border-pink-400",
      svg: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      ),
    },
    socials?.facebook && {
      id: "facebook",
      label: "Facebook",
      href: socials.facebook,
      style:
        "border-blue-400/35 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 hover:border-blue-400",
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      ),
    },
    socials?.linkedin && {
      id: "linkedin",
      label: "LinkedIn",
      href: socials.linkedin,
      style:
        "border-sky-400/35 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 hover:border-sky-400",
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true">
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
        </svg>
      ),
    },
    socials?.github && {
      id: "github",
      label: "GitHub",
      href: socials.github,
      style:
        "border-white/15 bg-white/[0.04] text-zinc-200 hover:border-amber-400/70 hover:text-amber-300 hover:bg-amber-400/10",
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true">
          <path d="M12 2C6.475 2 2 6.475 2 12a9.994 9.994 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.287-.6-1.175-1.025-1.412-.35-.188-.85-.65-.013-.663.788-.013 1.35.725 1.538 1.025.9 1.512 2.338 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.687-.1-.25-.45-1.275.1-2.65 0 0 .837-.263 2.75 1.025a9.28 9.28 0 0 1 2.5-.338c.85 0 1.7.113 2.5.338 1.912-1.3 2.75-1.025 2.75-1.025.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0 0 22 12c0-5.525-4.475-10-10-10z" />
        </svg>
      ),
    },
    whatsappUrl && {
      id: "whatsapp",
      label: "WhatsApp",
      href: whatsappUrl,
      style:
        "border-emerald-400/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400",
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true">
          <path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.77.46 3.5 1.34 5.03L2 22l5.12-1.34A9.96 9.96 0 0 0 12.04 22c5.52 0 10-4.48 10-10s-4.48-10-10-10zm5.82 14.12c-.24.68-1.42 1.3-1.97 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.9-4.27-5.05-4.47-.15-.2-1.21-1.6-1.21-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.32-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.35.07.13.07.76-.17 1.44z" />
        </svg>
      ),
    },
  ].filter(Boolean);

  if (items.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${alignClass}`}>
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={item.label}
          className={`inline-flex items-center justify-center border transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 ${dimClass} ${item.style}`}
        >
          {item.svg}
        </a>
      ))}
    </div>
  );
}
