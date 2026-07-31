import { beforeEach, describe, expect, it } from 'vitest';
import {
  activeDevices,
  currentHolder,
  deviceStatus,
  devicesOutCount,
  usePantryStore,
} from './store';

// Reset to the exact seed before every test so cases don't bleed into each other.
beforeEach(() => {
  usePantryStore.getState().resetDemo();
});

// A device that is 'in' on the seed (Samsung A53 has no events).
const FREE_DEVICE = 'device-samsung-a53';

describe('takeDevice / returnDevice', () => {
  it('marks the device out with the identified holder, then in on return', () => {
    usePantryStore.getState().identify('staff-furqaan');
    usePantryStore.getState().takeDevice(FREE_DEVICE);

    let s = usePantryStore.getState();
    expect(deviceStatus(s, FREE_DEVICE)).toBe('out');
    expect(currentHolder(s, FREE_DEVICE)).toBe('Furqaan');

    usePantryStore.getState().returnDevice(FREE_DEVICE);
    s = usePantryStore.getState();
    expect(deviceStatus(s, FREE_DEVICE)).toBe('in');
    expect(currentHolder(s, FREE_DEVICE)).toBeNull();
  });

  it('records handoffFromName when taking an already-out device and makes the new taker current', () => {
    usePantryStore.getState().identify('staff-ruby');
    usePantryStore.getState().takeDevice(FREE_DEVICE);
    expect(currentHolder(usePantryStore.getState(), FREE_DEVICE)).toBe('Ruby');

    // A different person takes it without a return in between → handoff.
    usePantryStore.getState().identify('staff-dan');
    usePantryStore.getState().takeDevice(FREE_DEVICE);

    const s = usePantryStore.getState();
    expect(deviceStatus(s, FREE_DEVICE)).toBe('out');
    expect(currentHolder(s, FREE_DEVICE)).toBe('Dan');

    const events = s.deviceEvents.filter((e) => e.deviceId === FREE_DEVICE);
    const handoff = events.find((e) => e.byName === 'Dan')!;
    expect(handoff.handoffFromName).toBe('Ruby');
  });

  it('no-ops when there is no identity', () => {
    usePantryStore.getState().clearIdentity();
    const before = usePantryStore.getState().deviceEvents.length;

    usePantryStore.getState().takeDevice(FREE_DEVICE);
    usePantryStore.getState().returnDevice(FREE_DEVICE);

    const s = usePantryStore.getState();
    expect(s.deviceEvents.length).toBe(before);
    expect(deviceStatus(s, FREE_DEVICE)).toBe('in');
  });
});

describe('seed device status', () => {
  it('has exactly the three seeded devices out with the right holders and a free device in', () => {
    const s = usePantryStore.getState();

    expect(deviceStatus(s, 'device-samsung-11-tablet')).toBe('out');
    expect(currentHolder(s, 'device-samsung-11-tablet')).toBe('Hair');

    expect(deviceStatus(s, 'device-pixel-8a')).toBe('out');
    expect(currentHolder(s, 'device-pixel-8a')).toBe('Brodie');

    expect(deviceStatus(s, 'device-iphone-xs-max')).toBe('out');
    expect(currentHolder(s, 'device-iphone-xs-max')).toBe('Bryce');

    // A device with a completed take+return trail is back in.
    expect(deviceStatus(s, 'device-ipad')).toBe('in');
    expect(currentHolder(s, 'device-ipad')).toBeNull();

    expect(devicesOutCount(s)).toBe(3);
    expect(activeDevices(s).length).toBe(11);
  });
});

describe('deleteDeviceEvent', () => {
  it('removes an event and recomputes status', () => {
    // iPhone XS Max is out via a single 'take' by Bryce; deleting it → in.
    const takeId = usePantryStore
      .getState()
      .deviceEvents.find(
        (e) => e.deviceId === 'device-iphone-xs-max' && e.type === 'take',
      )!.id;

    expect(deviceStatus(usePantryStore.getState(), 'device-iphone-xs-max')).toBe('out');

    usePantryStore.getState().deleteDeviceEvent(takeId);

    const s = usePantryStore.getState();
    expect(s.deviceEvents.some((e) => e.id === takeId)).toBe(false);
    expect(deviceStatus(s, 'device-iphone-xs-max')).toBe('in');
    expect(currentHolder(s, 'device-iphone-xs-max')).toBeNull();
  });
});
