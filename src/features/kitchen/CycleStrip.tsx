import { Truck } from 'lucide-react';
import type { Order } from '../../lib/types';
import { formatCutoff, formatDeliveryDate, isPastCutoff } from './format';

interface CycleStripProps {
  order: Order;
}

/** The weekly-cadence context line under the brand mark — a soft wash pill. */
export function CycleStrip({ order }: CycleStripProps) {
  const closing = order.status === 'open' && isPastCutoff(order.cutoffAt);
  const cutoffText = closing ? 'order closing now' : `order closes ${formatCutoff(order.cutoffAt)}`;

  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-[#eaf2fb] border border-[rgba(27,39,66,0.06)] px-3.5 py-1.5 text-sm text-[#1b2742]">
      <Truck className="w-4 h-4 shrink-0 text-[#6365b7]" aria-hidden="true" />
      <span>
        Next delivery <span className="font-medium">{formatDeliveryDate(order.deliveryDate)}</span>
        {' · '}
        {closing ? <span className="font-medium text-[#c70a4d]">{cutoffText}</span> : cutoffText}
      </span>
    </div>
  );
}

export default CycleStrip;
