import { TrendingUp } from 'lucide-react';
import { GhostButton, PrimaryButton } from '../../components/ui';

interface QtyAdviceCardProps {
  itemName: string;
  ranOutWeeks: number;
  ofWeeks: number;
  currentQty: number;
  suggestedQty: number;
  onUse: () => void;
  onDismiss: () => void;
  delayMs?: number;
}

/**
 * The hero recommendation card: "X ran out before Friday in N of the last M
 * weeks — try bumping the quantity." Indigo-tinted, styled like a §21 status
 * card (StatusCard only ships amber/emerald/rose, so this hand-rolls indigo).
 */
export function QtyAdviceCard({
  itemName,
  ranOutWeeks,
  ofWeeks,
  currentQty,
  suggestedQty,
  onUse,
  onDismiss,
  delayMs = 0,
}: QtyAdviceCardProps) {
  return (
    <div
      className="border border-indigo-500/20 bg-indigo-500/10 rounded-xl p-5 transition-all duration-300"
      style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: `${delayMs}ms`, opacity: 0 }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm theme-text-secondary">
              <span className="font-semibold theme-text-primary">
                {itemName} ran out before Friday in {ranOutWeeks} of the last {ofWeeks} weeks.
              </span>{' '}
              You order <span className="tabular-nums">{currentQty}</span> — try{' '}
              <span className="tabular-nums font-semibold text-indigo-400">{suggestedQty}</span>.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PrimaryButton type="button" onClick={onUse} className="px-4 py-2">
            Use {suggestedQty}
          </PrimaryButton>
          <GhostButton type="button" onClick={onDismiss} className="px-4 py-2">
            Dismiss
          </GhostButton>
        </div>
      </div>
    </div>
  );
}

export default QtyAdviceCard;
