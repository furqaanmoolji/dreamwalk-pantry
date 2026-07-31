import { useTheme } from '../../context/ThemeContext';
import type { Order } from '../../lib/types';
import { formatCutoff, formatDeliveryDate, isPastCutoff } from './format';

interface CycleStripProps {
  order: Order;
}

/** The weekly-cadence context line under the brand mark. */
export function CycleStrip({ order }: CycleStripProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const closing = order.status === 'open' && isPastCutoff(order.cutoffAt);
  const cutoffText = closing ? 'order closing now' : `order closes ${formatCutoff(order.cutoffAt)}`;

  return (
    <p className={`text-sm ${isDark ? 'text-white/60' : 'text-slate-500'}`}>
      Next delivery {formatDeliveryDate(order.deliveryDate)}
      {' · '}
      {closing ? <span className="text-amber-400 font-medium">{cutoffText}</span> : cutoffText}
    </p>
  );
}

export default CycleStrip;
