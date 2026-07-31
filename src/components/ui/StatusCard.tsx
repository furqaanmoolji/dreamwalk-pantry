import type { HTMLAttributes, ReactNode } from 'react';

export type StatusVariant = 'amber' | 'emerald' | 'rose';

interface StatusCardProps extends HTMLAttributes<HTMLDivElement> {
  variant: StatusVariant;
  children: ReactNode;
}

// §21 — Status-colored cards. Tinted background + matching border.
const VARIANT_CLASSES: Record<StatusVariant, string> = {
  amber: 'bg-amber-500/10 border-amber-500/20',
  emerald: 'bg-emerald-500/[0.06] border-emerald-500/20',
  rose: 'bg-rose-500/10 border-rose-500/20',
};

export function StatusCard({ variant, children, className = '', ...rest }: StatusCardProps) {
  return (
    <div
      className={`border rounded-xl p-4 transition-all duration-300 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export default StatusCard;
