import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Pantry Board — standard card. White, rounded-3xl, soft navy-tinted shadow. */
export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <div
      className={`rounded-3xl bg-white border border-[rgba(27,39,66,0.07)] p-6 shadow-[0_2px_10px_rgba(27,39,66,0.06)] transition-all duration-300 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;
