import type { InputHTMLAttributes } from 'react';
import { useTheme } from '../../context/ThemeContext';

type TextInputProps = InputHTMLAttributes<HTMLInputElement>;

/** §23 — Text input. Themed surface + indigo focus ring. */
export function TextInput({ className = '', type = 'text', ...rest }: TextInputProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <input
      type={type}
      className={`w-full px-4 py-3 min-h-[44px] rounded-xl border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus-visible:outline-2 focus-visible:outline-indigo-500 ${
        isDark
          ? 'bg-white/[0.04] border-white/[0.06] text-white placeholder-white/30 focus:border-indigo-500 focus:bg-white/[0.06]'
          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white'
      } ${className}`}
      {...rest}
    />
  );
}

export default TextInput;
