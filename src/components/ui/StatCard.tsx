import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

interface StatCardProps {
  label: string;
  value: number;
  format?: 'int' | 'money';
  /** Tailwind gradient string for the accent chip, e.g. "bg-gradient-to-br from-dw-magenta to-dw-indigo" */
  gradient: string;
  /** e.g. "shadow-[0_6px_18px_rgba(255,10,95,0.28)]" — applied to the chip */
  shadowClass: string;
  delayMs?: number;
}

const moneyFmt = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
});

/**
 * Pantry Board — dashboard stat card. White rounded-3xl, a small gradient
 * accent chip, an Inter uppercase-tracked label, and the animated number in
 * Fraunces. Counts up on mount via useAnimatedCounter. For money we animate in
 * cents (integers) and divide/format on the way out so it doesn't stutter.
 */
export function StatCard({
  label,
  value,
  format = 'int',
  gradient,
  shadowClass,
  delayMs = 0,
}: StatCardProps) {
  const isMoney = format === 'money';
  const target = isMoney ? Math.round(value * 100) : Math.round(value);
  const animated = useAnimatedCounter(target, 1200);
  const display = isMoney ? moneyFmt.format(animated / 100) : animated.toLocaleString();

  return (
    <div
      className="group relative overflow-hidden rounded-3xl bg-white border border-[rgba(27,39,66,0.07)] p-6 shadow-[0_2px_10px_rgba(27,39,66,0.06)] hover:shadow-[0_14px_36px_rgba(27,39,66,0.13)] hover:-translate-y-1 transition-all duration-300"
      style={{
        animation: 'fadeInUp 0.6s ease-out forwards',
        animationDelay: `${delayMs}ms`,
        opacity: 0,
      }}
    >
      <div className="relative">
        <div
          className={`w-11 h-11 rounded-xl mb-4 ${gradient} flex items-center justify-center shadow-lg ${shadowClass}`}
        >
          <span className="w-5 h-5 rounded-md bg-white/30" />
        </div>
        <h3 className="text-xs font-medium uppercase tracking-wider mb-1.5 text-[rgba(27,39,66,0.45)]">
          {label}
        </h3>
        <p className="font-display text-4xl font-semibold tabular-nums text-[#1b2742]">
          {display}
        </p>
      </div>
    </div>
  );
}

export default StatCard;
