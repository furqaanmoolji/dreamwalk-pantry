import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface GhostButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** Pantry Board — secondary ghost pill. Transparent, navy text, hairline border. */
export function GhostButton({ children, className = '', ...rest }: GhostButtonProps) {
  return (
    <button
      className={`px-4 py-3 min-h-[44px] rounded-full bg-transparent border border-[rgba(27,39,66,0.14)] text-[#1b2742] hover:bg-[rgba(27,39,66,0.05)] font-medium transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default GhostButton;
