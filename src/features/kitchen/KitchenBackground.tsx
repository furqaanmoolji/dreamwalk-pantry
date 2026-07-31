/**
 * §10 — Decorative page background: a light, warm treatment over the paper
 * base — two large, soft blurred brand blobs at low opacity for warmth.
 * Purely decorative, so it never intercepts taps.
 */
export function KitchenBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Magenta warmth, top-right */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#ff0a5f]/10 blur-[90px]" />
      {/* Mint coolness, bottom-left */}
      <div className="absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-[#8cebdd]/20 blur-[90px]" />
    </div>
  );
}

export default KitchenBackground;
