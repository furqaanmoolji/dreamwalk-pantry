import { MessageSquarePlus } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { PantryRequest, Urgency } from '../../lib/types';

const URGENCY_LABEL: Record<Urgency, string> = {
  nice_to_have: 'nice to have',
  needed_soon: 'needed soon',
  out_now: 'out now',
};

const URGENCY_TONE: Record<Urgency, string> = {
  nice_to_have: 'text-white/40',
  needed_soon: 'text-amber-400',
  out_now: 'text-rose-400',
};

interface OpenRequestsStripProps {
  requests: PantryRequest[];
}

/** Free-text "can we also get…" requests that aren't tied to a staple. */
export function OpenRequestsStrip({ requests }: OpenRequestsStripProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="flex flex-wrap gap-2">
      {requests.map((r) => (
        <div
          key={r.id}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm ${
            isDark
              ? 'bg-white/[0.02] border-white/[0.06] text-white/70'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          <MessageSquarePlus className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="font-medium theme-text-primary">{r.freeText}</span>
          <span className={isDark ? 'text-white/30' : 'text-slate-400'}>— {r.requestedByName}</span>
          <span className={URGENCY_TONE[r.urgency]}>· {URGENCY_LABEL[r.urgency]}</span>
        </div>
      ))}
    </div>
  );
}

export default OpenRequestsStrip;
