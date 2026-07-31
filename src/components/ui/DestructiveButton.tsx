import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface DestructiveButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** §22 — Destructive button (rose tint). */
export function DestructiveButton({ children, className = '', ...rest }: DestructiveButtonProps) {
  return (
    <button
      className={`px-4 py-2 min-h-[44px] rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-colors active:scale-[0.98] flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default DestructiveButton;
