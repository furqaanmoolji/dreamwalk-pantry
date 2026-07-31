import type { HTMLAttributes, ReactNode } from 'react';

export type StatusVariant = 'amber' | 'emerald' | 'rose';

interface StatusCardProps extends HTMLAttributes<HTMLDivElement> {
  variant: StatusVariant;
  children: ReactNode;
}

/**
 * Pantry Board — status cards reinterpreted as soft brand tints:
 *   emerald → mint (positive) · amber → honey (warning) · rose → magenta (alert).
 * Readable navy text on a tinted surface with a matching hairline border.
 */
const VARIANT_CLASSES: Record<StatusVariant, string> = {
  emerald: 'bg-[rgba(140,235,221,0.2)] border-[rgba(140,235,221,0.5)] text-[#1b2742]',
  amber: 'bg-[rgba(246,179,82,0.14)] border-[rgba(246,179,82,0.35)] text-[#1b2742]',
  rose: 'bg-[rgba(255,10,95,0.08)] border-[rgba(255,10,95,0.22)] text-[#1b2742]',
};

export function StatusCard({ variant, children, className = '', ...rest }: StatusCardProps) {
  return (
    <div
      className={`border rounded-3xl p-4 transition-all duration-300 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export default StatusCard;
