import { ExternalLink } from 'lucide-react';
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
  return (
    <a
      href={buildColesSearchUrl(term)}
      target="_blank"
      rel="noopener noreferrer"
      className={`px-3 min-h-[44px] rounded-xl font-medium text-sm inline-flex items-center gap-1.5 bg-[rgba(27,39,66,0.05)] hover:bg-[rgba(27,39,66,0.1)] border border-[rgba(27,39,66,0.1)] text-[rgba(27,39,66,0.6)] hover:text-[#1b2742] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] ${className}`}
    >
      <ExternalLink className="w-4 h-4" />
      {label}
    </a>
  );
}

export default ColesLink;
