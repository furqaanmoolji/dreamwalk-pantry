import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface GhostButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** §22 — Secondary ghost / glass button. */
export function GhostButton({ children, className = '', ...rest }: GhostButtonProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      className={`px-4 py-3 min-h-[44px] rounded-xl font-medium transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed ${
        isDark
          ? 'bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-white/70 hover:text-white'
          : 'bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-900'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default GhostButton;
