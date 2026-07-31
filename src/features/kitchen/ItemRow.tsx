import { useEffect, useRef, useState } from 'react';
import { Check, TrendingDown, PackageX } from 'lucide-react';
import { HoverCard, PillButton, StatusCard } from '../../components/ui';
import { useTheme } from '../../context/ThemeContext';
import type { Item } from '../../lib/types';

interface ItemRowProps {
  item: Item;
  onOrder: boolean;
  hasIdentity: boolean;
  onReportLow: (itemId: string) => void;
  onReportOut: (itemId: string) => void;
  onNeedIdentity: () => void;
}

const CONFIRM_MS = 2500;

/** A single grocery row: name + status, two one-tap report actions. */
export function ItemRow({
  item,
  onOrder,
  hasIdentity,
  onReportLow,
  onReportOut,
  onNeedIdentity,
}: ItemRowProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [reported, setReported] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const confirm = () => {
    setReported(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setReported(false), CONFIRM_MS);
  };

  const report = (action: (itemId: string) => void) => {
    if (!hasIdentity) {
      onNeedIdentity();
      return;
    }
    action(item.id);
    confirm();
  };

  const mutedClass = isDark ? 'text-white/40' : 'text-slate-400';
  const flashClass = reported ? 'animate-flash-border' : '';

  const inner = (
    <div className="w-full flex flex-col gap-3">
      {/* Name + meta */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-medium theme-text-primary">{item.name}</span>
        {item.packSize && <span className={`text-xs ${mutedClass}`}>{item.packSize}</span>}
        {item.forStaffName && (
          <span className="text-[10px] font-medium tracking-widest uppercase px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            {item.forStaffName}&apos;s
          </span>
        )}
      </div>

      {/* Status badges */}
      {(onOrder || item.stockState === 'low' || item.stockState === 'out') && (
        <div className="flex flex-wrap items-center gap-2">
          {item.stockState === 'low' && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium tracking-widest uppercase text-amber-400">
              <TrendingDown className="w-3 h-3" /> Running low
            </span>
          )}
          {item.stockState === 'out' && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium tracking-widest uppercase text-rose-400">
              <PackageX className="w-3 h-3" /> Out
            </span>
          )}
          {onOrder && (
            <span className="text-[10px] font-medium tracking-widest uppercase text-indigo-300/80">
              On this week&apos;s order
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2">
        <PillButton tone="amber" type="button" onClick={() => report(onReportLow)}>
          Getting low
        </PillButton>
        <PillButton tone="rose" type="button" onClick={() => report(onReportOut)}>
          Took the last one
        </PillButton>
      </div>

      {/* Inline confirmation */}
      {reported && (
        <p
          className="flex items-center gap-1.5 text-xs font-medium text-emerald-400"
          style={{ animation: 'fadeIn 0.25s ease-out forwards' }}
          role="status"
        >
          <Check className="w-3.5 h-3.5" />
          Noted — it&apos;s flagged for Wednesday&apos;s order
        </p>
      )}
    </div>
  );

  if (item.stockState === 'low' || item.stockState === 'out') {
    return (
      <StatusCard variant={item.stockState === 'low' ? 'amber' : 'rose'} className={flashClass}>
        {inner}
      </StatusCard>
    );
  }

  return <HoverCard className={flashClass}>{inner}</HoverCard>;
}

export default ItemRow;
