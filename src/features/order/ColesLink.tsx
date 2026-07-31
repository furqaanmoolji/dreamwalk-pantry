import { ExternalLink } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { buildColesSearchUrl } from '../../lib/coles';

interface ColesLinkProps {
  term: string;
  label?: string;
  className?: string;
}

/**
 * A ghost-styled anchor that opens a Coles product search for `term` in a new
 * tab. buildColesSearchUrl is the only sanctioned way to build the URL.
 */
export function ColesLink({ term, label = 'Coles', className = '' }: ColesLinkProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <a
      href={buildColesSearchUrl(term)}
      target="_blank"
      rel="noopener noreferrer"
      className={`px-3 min-h-[44px] rounded-xl font-medium text-sm inline-flex items-center gap-1.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-indigo-500 ${
        isDark
          ? 'bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-white/70 hover:text-white'
          : 'bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-900'
      } ${className}`}
    >
      <ExternalLink className="w-4 h-4" />
      {label}
    </a>
  );
}

export default ColesLink;
