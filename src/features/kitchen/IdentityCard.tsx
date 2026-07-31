import { forwardRef } from 'react';
import { User } from 'lucide-react';
import { Card, GhostButton, PillButton } from '../../components/ui';
import { useEasterEgg, useTripleTap } from '../../components/EasterEgg';
import type { Staff } from '../../lib/types';

const isBrodie = (s: Staff) =>
  s.id === 'staff-brodie' || s.firstName.toLowerCase() === 'brodie';

const isSam = (s: Staff) =>
  s.id === 'staff-sam' || s.firstName.toLowerCase() === 'sam';

interface IdentityCardProps {
  staff: Staff[];
  identityStaffId: string | null;
  highlighted: boolean;
  onIdentify: (staffId: string) => void;
  onClear: () => void;
}

/**
 * Identity block. When nobody is chosen it shows the "Who are you?" name grid;
 * once chosen it collapses to a compact "You're X" row. When `highlighted` it
 * flashes (used when someone taps a report action without picking a name).
 */
export const IdentityCard = forwardRef<HTMLDivElement, IdentityCardProps>(function IdentityCard(
  { staff, identityStaffId, highlighted, onIdentify, onClear },
  ref,
) {
  const me = staff.find((s) => s.id === identityStaffId) ?? null;

  // Easter eggs: Brodie's chip triple-taps to summon Dan; Sam's triggers the
  // ultimate Dan & Sam encore. Identity behaviour stays intact either way.
  const { openDan, openUltimate } = useEasterEgg();
  const danTap = useTripleTap(openDan);
  const ultimateTap = useTripleTap(openUltimate);

  if (me) {
    const meIsBrodie = isBrodie(me);
    const meIsSam = isSam(me);
    return (
      <div ref={ref} className={highlighted ? 'animate-flash-border rounded-3xl' : undefined}>
        <Card className="!p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm text-[rgba(27,39,66,0.7)]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(99,101,183,0.12)] text-[#6365b7]">
                <User className="h-4 w-4" />
              </span>
              You&apos;re{' '}
              <span
                className={`font-semibold text-[#1b2742] ${meIsBrodie || meIsSam ? 'cursor-pointer select-none' : ''}`}
                onClick={meIsBrodie ? danTap : meIsSam ? ultimateTap : undefined}
              >
                {me.firstName}
              </span>
            </span>
            <GhostButton
              type="button"
              onClick={onClear}
              className="!px-3 !py-1.5 text-xs"
            >
              not you?
            </GhostButton>
          </div>
        </Card>
      </div>
    );
  }

  const sorted = staff.slice().sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div ref={ref} className={highlighted ? 'animate-flash-border rounded-3xl' : undefined}>
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(99,101,183,0.12)] text-[#6365b7]">
            <User className="w-5 h-5" />
          </span>
          <h2 className="font-display text-lg font-semibold text-[#1b2742]">Who are you?</h2>
        </div>
        <p className="text-sm text-[rgba(27,39,66,0.55)] mb-4">
          Pick your name so the office knows who flagged what.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {sorted.map((s) => (
            <PillButton
              key={s.id}
              type="button"
              onClick={() => {
                onIdentify(s.id);
                // Brodie's chip feeds the Dan egg; Sam's the ultimate encore.
                if (isBrodie(s)) danTap();
                else if (isSam(s)) ultimateTap();
              }}
            >
              {s.firstName}
            </PillButton>
          ))}
        </div>
      </Card>
    </div>
  );
});

export default IdentityCard;
