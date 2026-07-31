import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface DestructiveButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** Pantry Board — danger pill. Soft magenta-red outline that fills on hover. */
export function DestructiveButton({ children, className = '', ...rest }: DestructiveButtonProps) {
  return (
    <button
      className={`px-4 py-2 min-h-[44px] rounded-full bg-[rgba(255,10,95,0.08)] border border-[rgba(255,10,95,0.28)] text-[#c70a4d] hover:bg-[rgba(255,10,95,0.16)] transition-colors active:scale-[0.98] flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default DestructiveButton;
