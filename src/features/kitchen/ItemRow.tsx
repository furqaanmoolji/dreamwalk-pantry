import { useEffect, useRef, useState } from 'react';
import { Check, TrendingDown, PackageX } from 'lucide-react';
import { PillButton, accentForItem } from '../../components/ui';
import { useEasterEgg, useTripleTap } from '../../components/EasterEgg';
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

/**
 * A single grocery item as a colourful Pinterest tile: emoji chip, name, meta,
 * status ribbon/badges, and two one-tap report actions.
 */
export function ItemRow({
  item,
  onOrder,
  hasIdentity,
  onReportLow,
  onReportOut,
  onNeedIdentity,
}: ItemRowProps) {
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

  // Easter egg: Celsius is Brodie's — triple-tap its chip to summon Dan.
  const { openDan } = useEasterEgg();
  const danTap = useTripleTap(openDan);
  const isCelsius =
    item.id === 'item-celsius' || item.name.toLowerCase().includes('celsius');

  const accent = accentForItem(item.name);
  const isLow = item.stockState === 'low';
  const isOut = item.stockState === 'out';
  const flashClass = reported ? 'animate-flash-border' : '';

  return (
    <div
      className={`overflow-hidden rounded-3xl bg-white border border-[rgba(27,39,66,0.08)] shadow-[0_2px_10px_rgba(27,39,66,0.06)] hover:shadow-[0_14px_36px_rgba(27,39,66,0.13)] hover:-translate-y-1 transition-all duration-300 ${flashClass}`}
    >
      {/* Low / out ribbon */}
      {(isLow || isOut) && (
        <div
          className={`flex items-center gap-1.5 px-4 py-1.5 text-[10px] font-semibold tracking-widest uppercase ${
            isOut
              ? 'bg-[rgba(255,10,95,0.1)] text-[#c70a4d]'
              : 'bg-[rgba(246,179,82,0.18)] text-[#8a5a12]'
          }`}
        >
          {isOut ? <PackageX className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {isOut ? 'Out' : 'Running low'}
        </div>
      )}

      <div className="flex flex-col gap-3 p-4">
        {/* Emoji chip (Celsius: triple-tap fires the Dan easter egg) */}
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full text-3xl ${accent.softBg} ${
            isCelsius ? 'cursor-pointer select-none' : ''
          }`}
          aria-hidden="true"
          onClick={isCelsius ? danTap : undefined}
        >
          {accent.emoji}
        </div>

        {/* Name + pack size */}
        <div className="flex flex-col gap-1">
          <span className="font-display text-base font-semibold leading-snug text-[#1b2742]">
            {item.name}
          </span>
          {item.packSize && (
            <span className="text-xs text-[rgba(27,39,66,0.45)]">{item.packSize}</span>
          )}
        </div>

        {/* Chips: for-staff + on-order */}
        {(item.forStaffName || onOrder) && (
          <div className="flex flex-wrap gap-1.5">
            {item.forStaffName && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium tracking-wide ${accent.softBg} ${accent.text}`}
              >
                for {item.forStaffName}
              </span>
            )}
            {onOrder && (
              <span className="rounded-md bg-[rgba(255,10,95,0.08)] px-1.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase text-[#c70a4d]">
                On this week&apos;s order
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2">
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
            className="flex items-center gap-1.5 text-xs font-medium text-[#12796c]"
            style={{ animation: 'fadeIn 0.25s ease-out forwards' }}
            role="status"
          >
            <Check className="w-3.5 h-3.5" />
            Noted — flagged for Wednesday&apos;s order
          </p>
        )}
      </div>
    </div>
  );
}

export default ItemRow;
