import type { HTMLAttributes, ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** §21 — Standard card. Glass surface in dark, white + border in light. */
export function Card({ children, className = '', ...rest }: CardProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      className={`rounded-2xl border p-6 transition-all duration-300 ${
        isDark
          ? 'bg-gradient-to-br from-white/[0.05] to-white/[0.02] border-white/[0.06]'
          : 'bg-white border-slate-200 shadow-sm'
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;
