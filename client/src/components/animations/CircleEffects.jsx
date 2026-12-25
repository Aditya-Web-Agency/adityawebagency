/**
 * Lightweight static circle & spotlight helpers (zero continuous spins / heavy masks).
 */
export function OrbitalTextRing({
  children,
  size = 120,
  className = "",
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full border border-dashed border-amber-400/35 ${className}`}
      style={{ width: size, height: size }}
    >
      {children}
    </div>
  );
}

export function MagneticCircle({ children, className = "" }) {
  return <div className={`inline-block ${className}`}>{children}</div>;
}

export function CircleSpotlightCard({ children, className = "", ...props }) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-[#101016] border border-white/[0.08] transition-colors duration-200 hover:border-amber-400/40 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CircleRevealFrame({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}
