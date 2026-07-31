import { useMemo, useState } from 'react';
import { Download, Plus, Smartphone } from 'lucide-react';
import { EmptyState, GhostButton, PrimaryButton, StatCard } from '../../components/ui';
import {
  activeDevices,
  currentHolder,
  deviceHeldSince,
  deviceHistory,
  deviceStatus,
  devicesOutCount,
  usePantryStore,
} from '../../lib/store';
import type { Device } from '../../lib/types';
import { BoardDeviceCard } from './BoardDeviceCard';
import { AddDeviceModal, type DeviceDraft } from './AddDeviceModal';
import { downloadDeviceHistoryCsv } from './deviceCsv';

type ModalState = { mode: 'add' } | { mode: 'edit'; device: Device } | null;

/**
 * The custodian ledger at /devices (inside AppShell). Shows who has what, the
 * full per-device audit trail, and the admin controls to keep it honest.
 */
export default function DevicesBoardScreen() {
  const state = usePantryStore();
  const { addDevice, editDevice, retireDevice, deleteDeviceEvent } = state;

  const [modal, setModal] = useState<ModalState>(null);

  const devices = useMemo(
    () => activeDevices(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.devices],
  );
  const outNow = devicesOutCount(state);
  const total = devices.length;
  const inNow = total - outNow;
  const hasEvents = state.deviceEvents.length > 0;

  const handleSubmit = (draft: DeviceDraft) => {
    if (modal?.mode === 'edit') {
      editDevice(modal.device.id, { name: draft.name, note: draft.note ?? '' });
    } else {
      addDevice(draft.name, draft.note);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div style={{ animation: 'fadeInUp 0.6s ease-out forwards' }}>
        <h1 className="mb-2 font-display text-4xl font-semibold text-[#1b2742]">Devices</h1>
        <p className="text-[rgba(27,39,66,0.55)]">Who has what, and the full history.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <StatCard
          label="Out now"
          value={outNow}
          format="int"
          gradient="bg-gradient-to-br from-[#ff0a5f] to-[#ff5c8a]"
          shadowClass="shadow-[#ff0a5f]/30"
          delayMs={100}
        />
        <StatCard
          label="Total devices"
          value={total}
          format="int"
          gradient="bg-gradient-to-br from-[#6365b7] to-[#8b8edb]"
          shadowClass="shadow-[#6365b7]/30"
          delayMs={200}
        />
        <StatCard
          label="In"
          value={inNow}
          format="int"
          gradient="bg-gradient-to-br from-[#3fc7b4] to-[#8cebdd]"
          shadowClass="shadow-[#8cebdd]/40"
          delayMs={300}
        />
      </div>

      {/* Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3"
        style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '350ms', opacity: 0 }}
      >
        <h2 className="font-display text-2xl font-semibold text-[#1b2742]">The ledger</h2>
        <div className="flex flex-wrap items-center gap-2">
          <GhostButton
            type="button"
            onClick={() => downloadDeviceHistoryCsv(state.deviceEvents, state.devices)}
            disabled={!hasEvents}
          >
            <Download className="h-4 w-4" />
            Export history (CSV)
          </GhostButton>
          <PrimaryButton type="button" onClick={() => setModal({ mode: 'add' })}>
            <Plus className="h-4 w-4" />
            Add device
          </PrimaryButton>
        </div>
      </div>

      {/* Device list */}
      {devices.length === 0 ? (
        <div style={{ animation: 'fadeInUp 0.6s ease-out forwards', animationDelay: '400ms', opacity: 0 }}>
          <EmptyState
            icon={<Smartphone />}
            title="No devices yet"
            description="Add the office's phones, tablets and watches to start the sign-out ledger."
            cta={
              <PrimaryButton type="button" onClick={() => setModal({ mode: 'add' })}>
                <Plus className="h-4 w-4" />
                Add device
              </PrimaryButton>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {devices.map((device, i) => (
            <BoardDeviceCard
              key={device.id}
              device={device}
              status={deviceStatus(state, device.id)}
              holder={currentHolder(state, device.id)}
              heldSince={deviceHeldSince(state, device.id)}
              history={deviceHistory(state, device.id)}
              onEdit={(d) => setModal({ mode: 'edit', device: d })}
              onRetire={retireDevice}
              onDeleteEvent={deleteDeviceEvent}
              delayMs={400 + Math.min(i, 8) * 50}
            />
          ))}
        </div>
      )}

      <AddDeviceModal
        open={modal != null}
        mode={modal?.mode ?? 'add'}
        initial={
          modal?.mode === 'edit'
            ? { name: modal.device.name, note: modal.device.note }
            : undefined
        }
        onClose={() => setModal(null)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
