import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';

export type PillTone = 'amber' | 'rose' | 'neutral';

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: PillTone;
  children: ReactNode;
}

/** §22 — Small pill button. Tone tints the surface for quick actions. */
export function PillButton({ tone = 'neutral', children, className = '', ...rest }: PillButtonProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  let toneClasses: string;
  if (tone === 'amber') {
    toneClasses = 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20';
  } else if (tone === 'rose') {
    toneClasses = 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20';
  } else {
    toneClasses = isDark
      ? 'bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white border border-white/[0.06]'
      : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200';
  }

  return (
    <button
      className={`px-3 py-1.5 min-h-[44px] rounded-lg text-sm font-medium transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed ${toneClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default PillButton;
