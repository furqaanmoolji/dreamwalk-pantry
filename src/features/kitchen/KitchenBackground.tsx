/**
 * §10 — Decorative page background: faint grid pattern + a single indigo
 * floating orb. Purely decorative, so it never intercepts taps.
 */
export function KitchenBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      {/* Single indigo orb */}
      <div
        className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 bg-indigo-500/30 rounded-full blur-[100px]"
        style={{ animation: 'pulse-glow 4s ease-in-out infinite' }}
      />
    </div>
  );
}

export default KitchenBackground;
