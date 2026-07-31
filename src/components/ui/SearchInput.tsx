import type { InputHTMLAttributes } from 'react';
import { Search } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

type SearchInputProps = InputHTMLAttributes<HTMLInputElement>;

/** §23 — Search input with a leading lucide Search icon. */
export function SearchInput({ className = '', placeholder = 'Search...', ...rest }: SearchInputProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="relative">
      <Search
        className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none ${
          isDark ? 'text-white/30' : 'text-slate-400'
        }`}
      />
      <input
        type="text"
        placeholder={placeholder}
        className={`w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus-visible:outline-2 focus-visible:outline-indigo-500 ${
          isDark
            ? 'bg-white/[0.04] border-white/[0.06] text-white placeholder-white/30 focus:border-indigo-500'
            : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500'
        } ${className}`}
        {...rest}
      />
    </div>
  );
}

export default SearchInput;
