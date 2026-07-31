import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type PillTone = 'amber' | 'rose' | 'neutral';

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: PillTone;
  children: ReactNode;
}

/** Pantry Board — small pill button. Tone tints the surface for quick actions. */
export function PillButton({ tone = 'neutral', children, className = '', ...rest }: PillButtonProps) {
  let toneClasses: string;
  if (tone === 'amber') {
    toneClasses =
      'bg-[rgba(246,179,82,0.14)] hover:bg-[rgba(246,179,82,0.26)] text-[#8a5a12] border border-[rgba(246,179,82,0.35)]';
  } else if (tone === 'rose') {
    toneClasses =
      'bg-[rgba(255,10,95,0.08)] hover:bg-[rgba(255,10,95,0.16)] text-[#c70a4d] border border-[rgba(255,10,95,0.22)]';
  } else {
    toneClasses =
      'bg-[rgba(27,39,66,0.05)] hover:bg-[rgba(27,39,66,0.1)] text-[#1b2742] border border-[rgba(27,39,66,0.1)]';
  }

  return (
    <button
      className={`px-3 py-1.5 min-h-[44px] rounded-full text-sm font-medium transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] disabled:opacity-50 disabled:cursor-not-allowed ${toneClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default PillButton;
