/**
 * Satisfying GPU-only hover lift card (transform + border + shadow, zero JS mousemove loops).
 */
export default function TiltCard({
  children,
  className = "",
  accent: _accent,
  maxTilt: _maxTilt,
  ...props
}) {
  return (
    <div
      className={`relative overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-amber-400/50 hover:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.65)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
