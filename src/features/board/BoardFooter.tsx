import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { PrimaryButton } from '../../components/ui';
import type { Item, OrderLine } from '../../lib/types';
import { CopyListButton } from '../order/CopyListButton';
import { formatMoney } from '../order/orderLines';

interface BoardFooterProps {
  estimatedTotal: number;
  lines: OrderLine[];
  items: Item[];
}

/** Sticky action bar at the bottom of the Board. */
export function BoardFooter({ estimatedTotal, lines, items }: BoardFooterProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const navigate = useNavigate();

  return (
    <div
      className={`sticky bottom-0 z-10 -mx-8 mt-8 px-8 py-4 border-t backdrop-blur-xl ${
        isDark ? 'border-white/[0.06] bg-[#0a0a0f]/80' : 'border-slate-200 bg-slate-50/80'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={`text-xs ${isDark ? 'text-white/40' : 'text-slate-500'}`}>Estimated total</p>
          <p className="text-2xl font-bold tabular-nums theme-text-primary">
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
