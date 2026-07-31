import { AlertCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ErrorBannerProps {
  message: string;
  className?: string;
}

/** §25 — Error banner. Rose-tinted with a leading alert icon. */
export function ErrorBanner({ message, className = '' }: ErrorBannerProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      className={`rounded-xl p-4 flex items-center gap-3 ${
        isDark ? 'bg-rose-500/10 border border-rose-500/20' : 'bg-rose-50 border border-rose-200'
      } ${className}`}
    >
      <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
      <p className={`text-sm ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>{message}</p>
    </div>
  );
}

export default ErrorBanner;
