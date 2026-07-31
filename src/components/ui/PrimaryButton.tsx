import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** Pantry Board — primary magenta pill CTA. */
export function PrimaryButton({ children, className = '', ...rest }: PrimaryButtonProps) {
  return (
    <button
      className={`px-5 py-3 min-h-[44px] rounded-full bg-[#ff0a5f] hover:bg-[#e00954] text-white font-medium shadow-[0_6px_18px_rgba(255,10,95,0.28)] hover:shadow-[0_10px_24px_rgba(255,10,95,0.34)] hover:-translate-y-0.5 transition-all duration-200 active:scale-[0.98] active:translate-y-0 flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:hover:translate-y-0 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default PrimaryButton;
