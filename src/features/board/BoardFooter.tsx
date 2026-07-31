import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PrimaryButton } from '../../components/ui';
import type { Item, OrderLine } from '../../lib/types';
import { CopyListButton } from '../order/CopyListButton';
import { formatMoney } from '../order/orderLines';

interface BoardFooterProps {
  estimatedTotal: number;
  lines: OrderLine[];
  items: Item[];
}

/** Sticky action bar at the bottom of the Board — clean white bar, soft top shadow. */
export function BoardFooter({ estimatedTotal, lines, items }: BoardFooterProps) {
  const navigate = useNavigate();

  return (
    <div className="sticky bottom-0 z-10 -mx-6 px-6 py-4 border-t border-[rgba(27,39,66,0.08)] bg-white shadow-[0_-4px_20px_rgba(27,39,66,0.06)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-[rgba(27,39,66,0.5)]">Estimated total</p>
          <p className="font-display text-3xl font-semibold tabular-nums text-[#1b2742]">
            {formatMoney(estimatedTotal)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <CopyListButton lines={lines} items={items} />
          <PrimaryButton type="button" onClick={() => navigate('/order')}>
            Review &amp; place order
            <ArrowRight className="w-4 h-4" />
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

export default BoardFooter;
