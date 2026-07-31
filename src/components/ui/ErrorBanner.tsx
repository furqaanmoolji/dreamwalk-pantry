import { AlertCircle } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  className?: string;
}

/** Pantry Board — error banner. Soft magenta tint with a leading alert icon. */
export function ErrorBanner({ message, className = '' }: ErrorBannerProps) {
  return (
    <div
      className={`rounded-2xl p-4 flex items-center gap-3 bg-[rgba(255,10,95,0.08)] border border-[rgba(255,10,95,0.22)] ${className}`}
    >
      <AlertCircle className="w-5 h-5 text-[#ff0a5f] flex-shrink-0" />
      <p className="text-sm text-[#c70a4d]">{message}</p>
    </div>
  );
}

export default ErrorBanner;
