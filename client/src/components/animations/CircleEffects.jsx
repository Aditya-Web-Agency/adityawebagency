/**
 * Lightweight circle badge helpers used on the About credentials section.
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

export function CircleRevealFrame({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}
