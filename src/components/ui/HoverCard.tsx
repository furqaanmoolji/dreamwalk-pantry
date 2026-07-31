import type { HTMLAttributes, ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface HoverCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** §21 — Hoverable list-item card. Border + background lift on hover. */
export function HoverCard({ children, className = '', ...rest }: HoverCardProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      className={`group flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 ${
        isDark
          ? 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.12]'
          : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export default HoverCard;
