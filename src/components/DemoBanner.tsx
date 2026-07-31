import { RotateCcw, MessageSquare } from 'lucide-react';
import { usePantryStore } from '../lib/store';
import { GhostButton } from './ui';

const FEEDBACK_MAILTO =
  'mailto:furqaan@dreamwalk.com.au?subject=Pantry%20prototype%20feedback';

/**
 * Slim honey-tinted prototype bar shown above the header on every screen.
 * Explains that data is local-only, offers a reset, and links to email feedback.
 */
export function DemoBanner() {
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
    <div className="w-full px-4 py-2">
      <div className="flex items-center gap-3 rounded-2xl bg-[rgba(246,179,82,0.14)] border border-[rgba(246,179,82,0.3)] px-4 py-1.5 text-xs">
        <span className="flex-1 min-w-0 text-[#1b2742]">
          <span className="font-semibold">Prototype</span>
          {' — data lives in this browser only. Play freely.'}
        </span>

        <GhostButton
          type="button"
          onClick={handleReset}
          className="shrink-0 !min-h-0 !px-3 !py-1.5 text-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset demo data
        </GhostButton>

        <a
          href={FEEDBACK_MAILTO}
          className="shrink-0 inline-flex items-center gap-1.5 px-2 py-1.5 min-h-[44px] rounded-full font-medium text-[#8a5a12] hover:text-[#6d4610] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Send feedback
        </a>
      </div>
    </div>
  );
}

export default DemoBanner;
