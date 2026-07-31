import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  className?: string;
}

/** Pantry Board — inline loading spinner (always Loader2, magenta brand tint). */
export function Spinner({ className = 'w-8 h-8' }: SpinnerProps) {
  return (
    <div className="flex items-center justify-center py-8">
      <Loader2 className={`text-[#ff0a5f] animate-spin ${className}`} />
    </div>
  );
}

export default Spinner;
