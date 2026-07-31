import { MessageSquarePlus } from 'lucide-react';
import type { PantryRequest, Urgency } from '../../lib/types';

const URGENCY_LABEL: Record<Urgency, string> = {
  nice_to_have: 'nice to have',
  needed_soon: 'needed soon',
  out_now: 'out now',
};

const URGENCY_TONE: Record<Urgency, string> = {
  nice_to_have: 'text-[rgba(27,39,66,0.5)]',
  needed_soon: 'text-[#8a5a12]',
  out_now: 'text-[#c70a4d]',
};

interface OpenRequestsStripProps {
  requests: PantryRequest[];
}

/** Free-text "can we also get…" requests that aren't tied to a staple, as soft chips. */
export function OpenRequestsStrip({ requests }: OpenRequestsStripProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {requests.map((r) => (
        <div
          key={r.id}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-full text-sm bg-[rgba(99,101,183,0.08)] border border-[rgba(99,101,183,0.16)]"
        >
          <MessageSquarePlus className="w-4 h-4 text-[#6365b7] shrink-0" />
          <span className="font-medium text-[#1b2742]">{r.freeText}</span>
          <span className="text-[rgba(27,39,66,0.45)]">— {r.requestedByName}</span>
          <span className={URGENCY_TONE[r.urgency]}>· {URGENCY_LABEL[r.urgency]}</span>
        </div>
      ))}
    </div>
  );
}

export default OpenRequestsStrip;
