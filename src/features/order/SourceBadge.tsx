import { useTheme } from '../../context/ThemeContext';
import type { LineSource } from '../../lib/types';
import { sourceBadge } from './orderLines';

/** Tiny uppercase provenance badge for an order line (§4 tiny label). */
export function SourceBadge({ source }: { source: LineSource }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { label, tone } = sourceBadge(source);

  const color =
    tone === 'amber'
      ? 'text-amber-400'
      : tone === 'request'
        ? 'text-indigo-400'
        : isDark
          ? 'text-white/40'
          : 'text-slate-400';

  return (
    <span className={`text-[10px] font-medium tracking-widest uppercase ${color}`}>{label}</span>
  );
}

export default SourceBadge;
