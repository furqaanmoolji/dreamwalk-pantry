import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { PackageOpen, Plus, Truck } from 'lucide-react';
import { DemoBanner } from '../../components/DemoBanner';
import { EmptyState, GhostButton, PrimaryButton, StatusCard } from '../../components/ui';
import { usePantryStore } from '../../lib/store';
import type { Urgency } from '../../lib/types';
import { KitchenBackground } from './KitchenBackground';
import { BrandMark } from './BrandMark';
import { CycleStrip } from './CycleStrip';
import { IdentityCard } from './IdentityCard';
import { ItemRow } from './ItemRow';
import { RequestModal } from './RequestModal';

/** Staggered fadeInUp entrance (§15) — invisible until its delay starts. */
function stagger(index: number, stepMs = 80): CSSProperties {
  return {
    animation: 'fadeInUp 0.6s ease-out forwards',
    animationDelay: `${index * stepMs}ms`,
    opacity: 0,
  };
}

/**
 * The mobile-first grocery capture page at /r. Standalone (no AppShell): staff
 * open it on a phone to flag staples running low/out and request extras.
 */
export default function KitchenScreen() {
  const staff = usePantryStore((s) => s.staff);
  const items = usePantryStore((s) => s.items);
  const requests = usePantryStore((s) => s.requests);
  const order = usePantryStore((s) => s.orders[0]);
  const identityStaffId = usePantryStore((s) => s.identityStaffId);

  const identify = usePantryStore((s) => s.identify);
  const clearIdentity = usePantryStore((s) => s.clearIdentity);
  const reportLow = usePantryStore((s) => s.reportLow);
  const reportOut = usePantryStore((s) => s.reportOut);
  const addRequest = usePantryStore((s) => s.addRequest);

  const hasIdentity = identityStaffId != null;

  const identityRef = useRef<HTMLDivElement>(null);
  const [highlightIdentity, setHighlightIdentity] = useState(false);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const activeItems = useMemo(() => {
    return items
      .filter((i) => i.isActive)
      .slice()
      .sort((a, b) => Number(b.isStaple) - Number(a.isStaple));
  }, [items]);

  const onOrderItemIds = useMemo(
    () => new Set(order.lines.map((l) => l.itemId).filter((id): id is string => Boolean(id))),
    [order],
  );

  const openTextRequests = useMemo(
    () => requests.filter((r) => r.status === 'open' && r.freeText),
    [requests],
  );

  const nudgeIdentity = () => {
    identityRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightIdentity(true);
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => setHighlightIdentity(false), 1200);
  };

  const handleAsk = () => {
    if (!hasIdentity) {
      nudgeIdentity();
      return;
    }
    setModalOpen(true);
  };

  const handleSubmitRequest = (r: { freeText: string; urgency: Urgency; note?: string }) => {
    addRequest(r);
  };

  let step = 0;

  return (
    <div className="relative min-h-dvh theme-bg-primary overflow-x-hidden">
      <KitchenBackground />

      <div className="relative z-10">
        <DemoBanner />

        <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-16 pt-6">
          {/* Brand + cycle */}
          <header style={stagger(step++)}>
            <BrandMark />
            <div className="mt-2">
              <CycleStrip order={order} />
            </div>
          </header>

          {/* Delivery check-in */}
          {order.status === 'placed' && (
            <div style={stagger(step++)}>
              <StatusCard variant="emerald">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-[#12796c]">
                    <Truck className="w-5 h-5 shrink-0" />
                    <span className="font-medium text-[#1b2742]">
                      Friday&apos;s delivery arrived? Check it in.
                    </span>
                  </div>
                  <Link
                    to="/order"
                    className="self-start rounded-full focus-visible:outline-2 focus-visible:outline-[#ff0a5f]"
                  >
                    <GhostButton type="button" tabIndex={-1}>
                      Check in delivery
                    </GhostButton>
                  </Link>
                </div>
              </StatusCard>
            </div>
          )}

          {/* Identity */}
          <div style={stagger(step++)}>
            <IdentityCard
              ref={identityRef}
              staff={staff}
              identityStaffId={identityStaffId}
              highlighted={highlightIdentity}
              onIdentify={identify}
              onClear={clearIdentity}
            />
          </div>

          {/* Items */}
          <section style={stagger(step++)}>
            <h2 className="font-display text-xl font-semibold text-[#1b2742]">
              What&apos;s in the kitchen
            </h2>
            <p className="text-sm text-[rgba(27,39,66,0.55)] mt-1">
              Running low or took the last one? One tap flags it for Wednesday&apos;s order.
            </p>
          </section>

          {activeItems.length === 0 ? (
            <div style={stagger(step++)}>
              <EmptyState
                icon={<PackageOpen />}
                title="Nothing to show"
                description="There are no items to report on right now."
              />
            </div>
          ) : (
            <div className="columns-2 gap-3 sm:columns-3 [&>*]:mb-3 [&>*]:break-inside-avoid">
              {activeItems.map((item, i) => (
                <div key={item.id} style={stagger(i, 100)}>
                  <ItemRow
                    item={item}
                    onOrder={onOrderItemIds.has(item.id)}
                    hasIdentity={hasIdentity}
                    onReportLow={reportLow}
                    onReportOut={reportOut}
                    onNeedIdentity={nudgeIdentity}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Ask for something else */}
          <div style={stagger(activeItems.length + 1, 100)} className="flex flex-col gap-3">
            <PrimaryButton type="button" onClick={handleAsk} className="w-full">
              <Plus className="w-5 h-5" />
              Ask for something else
            </PrimaryButton>

            {openTextRequests.length > 0 && (
              <div>
                <h3 className="text-xs font-medium tracking-widest uppercase text-[rgba(27,39,66,0.45)] mb-2">
                  Already on the list
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {openTextRequests.map((r) => (
                    <li
                      key={r.id}
                      className="rounded-full bg-white border border-[rgba(27,39,66,0.08)] px-3 py-1.5 text-sm shadow-[0_2px_10px_rgba(27,39,66,0.06)]"
                    >
                      <span className="font-medium text-[#1b2742]">{r.freeText}</span>
                      <span className="text-[rgba(27,39,66,0.55)]"> — {r.requestedByName}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <RequestModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmitRequest}
      />
    </div>
  );
}
