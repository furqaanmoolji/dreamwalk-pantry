import type { InputHTMLAttributes } from 'react';
import { Search } from 'lucide-react';

type SearchInputProps = InputHTMLAttributes<HTMLInputElement>;

/** Pantry Board — search input with a leading lucide Search icon. */
export function SearchInput({ className = '', placeholder = 'Search...', ...rest }: SearchInputProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-[rgba(27,39,66,0.4)]" />
      <input
        type="text"
        placeholder={placeholder}
        className={`w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-2xl border border-[rgba(27,39,66,0.08)] bg-[rgba(27,39,66,0.04)] text-sm text-[#1b2742] placeholder-[rgba(27,39,66,0.4)] transition-all focus:outline-none focus:bg-white focus:border-[#ff0a5f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] ${className}`}
        {...rest}
      />
    </div>
  );
}

export default SearchInput;
