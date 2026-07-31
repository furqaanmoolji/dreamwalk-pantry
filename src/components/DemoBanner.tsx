import { RotateCcw, MessageSquare } from 'lucide-react';
import { usePantryStore } from '../lib/store';
import { useTheme } from '../context/ThemeContext';

const FEEDBACK_MAILTO =
  'mailto:furqaan@dreamwalk.com.au?subject=Pantry%20prototype%20feedback';

/**
 * Thin amber-tinted glass bar shown on every screen. Explains that data is
 * local-only, offers a reset, and links to email feedback.
 */
export function DemoBanner() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const resetDemo = usePantryStore((s) => s.resetDemo);

  const handleReset = () => {
    if (
      window.confirm(
        'Reset all demo data back to its starting state? Anything you changed in this browser will be lost.',
      )
    ) {
      resetDemo();
    }
  };

  return (
    <div className="w-full backdrop-blur-xl bg-amber-500/10 border-b border-amber-500/20">
      <div className="flex items-center gap-3 px-4 py-2 text-xs">
        <span className="text-amber-300/90 flex-1 min-w-0">
          <span className="font-semibold">Prototype</span>
          {' — data lives in this browser only. Play freely.'}
        </span>

        <button
          type="button"
          onClick={handleReset}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg font-medium transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-indigo-500 ${
            isDark
              ? 'bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white border border-white/[0.06]'
              : 'bg-white/60 hover:bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset demo data
        </button>

        <a
          href={FEEDBACK_MAILTO}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${
            isDark ? 'text-amber-300/80 hover:text-amber-200' : 'text-amber-700 hover:text-amber-900'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Send feedback
        </a>
      </div>
    </div>
  );
}

export default DemoBanner;
