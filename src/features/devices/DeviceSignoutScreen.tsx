import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Smartphone } from 'lucide-react';
import { DemoBanner } from '../../components/DemoBanner';
import { EmptyState } from '../../components/ui';
import {
  activeDevices,
  currentHolder,
  deviceHeldSince,
  deviceStatus,
  usePantryStore,
} from '../../lib/store';
import { KitchenBackground } from '../kitchen/KitchenBackground';
import { IdentityCard } from '../kitchen/IdentityCard';
import { SignoutDeviceRow } from './SignoutDeviceRow';

/** Staggered fadeInUp entrance — invisible until its delay starts. */
function stagger(index: number, stepMs = 80): CSSProperties {
  return {
    animation: 'fadeInUp 0.6s ease-out forwards',
    animationDelay: `${index * stepMs}ms`,
    opacity: 0,
  };
}

/**
 * The mobile-first device sign-out page at /d. Standalone (no AppShell): staff
 * open it on a phone to tap a device out when they grab it and back in when they
 * return it. Sibling of the kitchen capture page at /r.
 */
export default function DeviceSignoutScreen() {
  const state = usePantryStore();
  const staff = state.staff;
  const identityStaffId = state.identityStaffId;
  const identify = state.identify;
  const clearIdentity = state.clearIdentity;
  const takeDevice = state.takeDevice;
  const returnDevice = state.returnDevice;

  const hasIdentity = identityStaffId != null;

  const identityRef = useRef<HTMLDivElement>(null);
  const [highlightIdentity, setHighlightIdentity] = useState(false);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // OUT devices first so what needs bringing back is up top; stable otherwise.
  const devices = useMemo(() => {
    return activeDevices(state)
      .map((d) => ({ device: d, status: deviceStatus(state, d.id) }))
      .sort((a, b) => Number(b.status === 'out') - Number(a.status === 'out'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.devices, state.deviceEvents]);

  const nudgeIdentity = () => {
    identityRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightIdentity(true);
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => setHighlightIdentity(false), 1200);
  };

  let step = 0;

  return (
    <div className="relative min-h-dvh theme-bg-primary overflow-x-hidden">
      <KitchenBackground />

      <div className="relative z-10">
        <DemoBanner />

        <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-16 pt-6">
          {/* Masthead */}
          <header style={stagger(step++)}>
            <span className="text-[10px] font-semibold uppercase leading-none tracking-[0.22em] text-[rgba(27,39,66,0.55)]">
              Dreamwalk
            </span>
            <span className="mt-1 flex items-center gap-1.5 font-display text-3xl font-semibold leading-none tracking-tight text-[#1b2742]">
              Devices
              <span className="inline-block h-2 w-2 rounded-full bg-[#ff0a5f]" aria-hidden="true" />
            </span>
            <p className="mt-2 text-sm text-[rgba(27,39,66,0.55)]">
              Grab one, tap it out. Bring it back, tap it in.
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              <Link
                to="/r"
                className="rounded-full font-medium text-[#c70a4d] hover:text-[#e00954] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
              >
                ← Groceries
              </Link>
              <Link
                to="/devices"
                className="rounded-full font-medium text-[rgba(27,39,66,0.55)] hover:text-[#1b2742] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
              >
                Full board & history →
              </Link>
            </div>
          </header>

          {/* Identity — reuses the exact kitchen name-pick */}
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

          {/* Devices */}
          <section style={stagger(step++)}>
            <h2 className="font-display text-xl font-semibold text-[#1b2742]">In the office</h2>
            <p className="mt-1 text-sm text-[rgba(27,39,66,0.55)]">
              One tap logs who has what — so nothing goes missing without a trail.
            </p>
          </section>

          {devices.length === 0 ? (
            <div style={stagger(step++)}>
              <EmptyState
                icon={<Smartphone />}
                title="No devices yet"
                description="Once the custodian adds devices, they'll show up here to sign out."
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {devices.map(({ device, status }, i) => (
                <div key={device.id} style={stagger(i, 90)}>
                  <SignoutDeviceRow
                    device={device}
                    status={status}
                    holder={currentHolder(state, device.id)}
                    heldSince={deviceHeldSince(state, device.id)}
                    hasIdentity={hasIdentity}
                    onTake={takeDevice}
                    onReturn={returnDevice}
                    onNeedIdentity={nudgeIdentity}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
