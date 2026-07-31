import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  className?: string;
}

/** §25 — Inline loading spinner (never a bare div — always Loader2). */
export function Spinner({ className = 'w-8 h-8' }: SpinnerProps) {
  return (
    <div className="flex items-center justify-center py-8">
      <Loader2 className={`text-indigo-400 animate-spin ${className}`} />
    </div>
  );
}

export default Spinner;
