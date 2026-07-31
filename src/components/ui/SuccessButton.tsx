import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface SuccessButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** §22 — Success gradient button (emerald→teal) with colored shadow. */
export function SuccessButton({ children, className = '', ...rest }: SuccessButtonProps) {
  return (
    <button
      className={`px-5 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-medium shadow-lg shadow-emerald-500/25 transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default SuccessButton;
