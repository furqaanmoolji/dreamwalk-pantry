import type { ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  cta?: ReactNode;
}

/** §25 — Empty state. Centered icon, title, optional description + CTA. */
export function EmptyState({ icon, title, description, cta }: EmptyStateProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className={`text-center py-16 ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
      <div className="mx-auto mb-4 opacity-50 flex items-center justify-center [&>svg]:w-16 [&>svg]:h-16 [&>svg]:mx-auto">
        {icon}
      </div>
      <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
        {title}
      </h3>
      {description && <p className="text-sm mb-6">{description}</p>}
      {cta && <div className="flex justify-center">{cta}</div>}
    </div>
  );
}

export default EmptyState;
