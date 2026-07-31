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
 * The hero recommendation "pin": a large, soft indigo→wash card that says
 * "X ran out before Friday in N of the last M weeks — try bumping the quantity."
 * A magenta "Use N" CTA applies the suggestion; a ghost "Dismiss" hides it.
 * Purely presentational — the parent owns the updateLineQty / dismiss behaviour.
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
      className="rounded-3xl p-6 bg-gradient-to-br from-[rgba(99,101,183,0.1)] to-[#eaf2fb] border border-[rgba(99,101,183,0.18)] shadow-[0_2px_10px_rgba(27,39,66,0.06)] hover:shadow-[0_14px_36px_rgba(27,39,66,0.13)] hover:-translate-y-1 transition-all duration-300"
      style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: `${delayMs}ms`, opacity: 0 }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#6365b7] to-[#8b8edb] flex items-center justify-center shadow-[0_6px_18px_rgba(99,101,183,0.3)]">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] leading-relaxed text-[rgba(27,39,66,0.7)]">
              <span className="font-semibold text-[#1b2742]">
                {itemName} ran out before Friday in {ranOutWeeks} of the last {ofWeeks} weeks.
              </span>{' '}
              You order <span className="tabular-nums">{currentQty}</span> — try{' '}
              <span className="tabular-nums font-semibold text-[#ff0a5f]">{suggestedQty}</span>.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PrimaryButton type="button" onClick={onUse}>
            Use {suggestedQty}
          </PrimaryButton>
          <GhostButton type="button" onClick={onDismiss}>
            Dismiss
          </GhostButton>
        </div>
      </div>
    </div>
  );
}

export default QtyAdviceCard;
