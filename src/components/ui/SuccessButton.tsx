import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface SuccessButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** Pantry Board — positive/confirm pill. Mint fill with readable navy text. */
export function SuccessButton({ children, className = '', ...rest }: SuccessButtonProps) {
  return (
    <button
      className={`px-5 py-3 min-h-[44px] rounded-full bg-[#8cebdd] hover:bg-[#77e3d2] text-[#1b2742] font-semibold shadow-[0_6px_18px_rgba(140,235,221,0.4)] hover:shadow-[0_10px_24px_rgba(140,235,221,0.5)] hover:-translate-y-0.5 transition-all duration-200 active:scale-[0.98] active:translate-y-0 flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:hover:translate-y-0 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default SuccessButton;
