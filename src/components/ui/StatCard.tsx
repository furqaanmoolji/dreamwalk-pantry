import { useTheme } from '../../context/ThemeContext';
import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

interface StatCardProps {
  label: string;
  value: number;
  format?: 'int' | 'money';
  /** e.g. "bg-gradient-to-br from-indigo-500 to-purple-600" */
  gradient: string;
  /** e.g. "shadow-indigo-500/25" */
  shadowClass: string;
  delayMs?: number;
}

const moneyFmt = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
});

/**
 * §18 — Dashboard stat card. Counts its value up on mount via
 * useAnimatedCounter. For money we animate the value in *cents* (integers,
 * as the hook returns) and divide/format on the way out so it doesn't stutter.
 */
export function StatCard({
  label,
  value,
  format = 'int',
  gradient,
  shadowClass,
  delayMs = 0,
}: StatCardProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const isMoney = format === 'money';
  const target = isMoney ? Math.round(value * 100) : Math.round(value);
  const animated = useAnimatedCounter(target, 1200);
  const display = isMoney ? moneyFmt.format(animated / 100) : animated.toLocaleString();

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-500 ${
        isDark
          ? 'bg-gradient-to-br from-white/[0.05] to-white/[0.02] border border-white/[0.06] hover:border-white/[0.12]'
          : 'bg-white border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md'
      }`}
      style={{
        animation: 'fadeInUp 0.6s ease-out forwards',
        animationDelay: `${delayMs}ms`,
        opacity: 0,
      }}
    >
      {/* Gradient overlay on hover */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-[0.06] transition-opacity duration-500 ${gradient}`}
      />

      <div className="relative">
        <div
          className={`w-12 h-12 rounded-xl mb-4 ${gradient} flex items-center justify-center shadow-lg ${shadowClass}`}
        >
          <span className="w-6 h-6 rounded-md bg-white/20" />
        </div>
        <h3 className={`text-sm font-medium mb-1 ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
          {label}
        </h3>
        <p
          className={`text-4xl font-bold tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}
        >
          {display}
        </p>
      </div>

      {/* Decorative blurred corner element */}
      <div
        className={`absolute -right-8 -bottom-8 w-32 h-32 rounded-full ${gradient} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity duration-500`}
      />
    </div>
  );
}

export default StatCard;
