/**
 * Zero-CPU static ambient gradient (replaced heavy 60fps Canvas rAF loop).
 */
export default function SpotlightCanvas({
  color = "245, 158, 11",
  secondaryColor = "16, 185, 129",
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background: `radial-gradient(60% 45% at 50% 0%, rgba(${color}, 0.12) 0%, transparent 70%), radial-gradient(40% 35% at 88% 75%, rgba(${secondaryColor}, 0.06) 0%, transparent 70%)`,
      }}
    />
  );
}
