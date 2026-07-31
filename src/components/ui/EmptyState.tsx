import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  cta?: ReactNode;
}

/** Pantry Board — friendly empty state. Big icon in a soft tinted circle, Fraunces title. */
export function EmptyState({ icon, title, description, cta }: EmptyStateProps) {
  return (
    <div className="text-center py-16 text-[rgba(27,39,66,0.55)]">
      <div className="mx-auto mb-5 w-20 h-20 rounded-full bg-[rgba(255,10,95,0.08)] text-[#ff0a5f] flex items-center justify-center [&>svg]:w-9 [&>svg]:h-9">
        {icon}
      </div>
      <h3 className="font-display text-xl font-semibold mb-2 text-[#1b2742]">{title}</h3>
      {description && <p className="text-sm mb-6 max-w-sm mx-auto">{description}</p>}
      {cta && <div className="flex justify-center">{cta}</div>}
    </div>
  );
}

export default EmptyState;
