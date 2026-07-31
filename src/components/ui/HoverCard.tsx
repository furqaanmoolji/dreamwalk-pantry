import type { HTMLAttributes, ReactNode } from 'react';

interface HoverCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Pantry Board — hoverable card. Lifts and deepens its shadow on hover. */
export function HoverCard({ children, className = '', ...rest }: HoverCardProps) {
  return (
    <div
      className={`group flex items-center gap-4 p-4 rounded-3xl bg-white border border-[rgba(27,39,66,0.07)] shadow-[0_2px_10px_rgba(27,39,66,0.06)] hover:shadow-[0_14px_36px_rgba(27,39,66,0.13)] hover:-translate-y-1 transition-all duration-300 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export default HoverCard;
