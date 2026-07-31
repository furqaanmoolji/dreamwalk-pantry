// An ORIGINAL, copyright-free "encore" jingle synthesized with Web Audio.
// Warm and a little emotional — a soft piano pad with a gentle guitar-style
// arpeggio over a vi–IV–I–V progression (chords/progressions aren't
// copyrightable, and the melody here is original), so it can play anywhere,
// including the public link. Mirrors the guard style of guitarStrum.ts.

// Note frequencies (equal temperament), just the ones this piece uses.
const F = {
  C3: 130.81, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0,
  C4: 261.63, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0,
  C5: 523.25, E5: 659.25,
} as const;

// vi – IV – I – V in C major (Am – F – C – G): the classic "emotional" loop.
// `pad` = sustained triad; `arp` = notes plucked in sequence across the bar.
const CHORDS: { pad: number[]; arp: number[] }[] = [
  { pad: [F.A3, F.C4, F.E4], arp: [F.A3, F.C4, F.E4, F.A4] }, // Am
  { pad: [F.F3, F.A3, F.C4], arp: [F.F3, F.A3, F.C4, F.F4] }, // F
  { pad: [F.C3, F.G3, F.C4], arp: [F.C4, F.E4, F.G4, F.C5] }, // C
  { pad: [F.G3, F.C4, F.E4], arp: [F.G3, F.C4, F.E4, F.G4] }, // G
];

const CHORD_S = 2.2; // seconds per chord
const BAR_S = CHORDS.length * CHORD_S;

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Start the looping encore anthem. Returns a stop function. Must be called
 * from within a user gesture (so the AudioContext is allowed to run). Safe to
 * call the returned stop twice; no-ops if Web Audio is unavailable.
 */
export function startEncoreAnthem(): () => void {
  const AC = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
  if (!AC) return () => {};

  let ctx: AudioContext;
  try {
    ctx = new AC();
  } catch {
    return () => {};
  }
  try {
    void ctx.resume();
  } catch {
    /* ignore */
  }

  try {
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 2600; // roll off the highs → softer, warmer
    master.connect(warmth);
    warmth.connect(ctx.destination);

    // Gentle fade-in so it swells in rather than stabbing.
    const t0 = ctx.currentTime;
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.exponentialRampToValueAtTime(0.3, t0 + 1.3);

    const live: OscillatorNode[] = [];
    const voice = (
      freq: number,
      at: number,
      dur: number,
      peak: number,
      type: OscillatorType,
      attack: number,
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      // A second sine an octave up, very quiet, for a little shimmer/warmth.
      const shimmer = ctx.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.value = freq * 2.002;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

      const shimGain = ctx.createGain();
      shimGain.gain.value = 0.18;

      osc.connect(g);
      shimmer.connect(shimGain);
      shimGain.connect(g);
      g.connect(master);

      osc.start(at);
      shimmer.start(at);
      osc.stop(at + dur + 0.1);
      shimmer.stop(at + dur + 0.1);
      live.push(osc, shimmer);
    };

    const scheduleBar = (base: number) => {
      CHORDS.forEach((c, i) => {
        const at = base + i * CHORD_S;
        // Piano-ish pad — slow attack, held across the chord.
        c.pad.forEach((f) => voice(f, at, CHORD_S * 1.05, 0.14, 'triangle', 0.35));
        // Guitar-ish arpeggio — quick plucks stepping through the bar.
        c.arp.forEach((f, j) =>
          voice(f, at + j * (CHORD_S / 4), CHORD_S / 3, 0.12, 'sine', 0.02),
        );
      });
    };

    scheduleBar(ctx.currentTime + 0.1);
    const id = window.setInterval(() => scheduleBar(ctx.currentTime + 0.05), BAR_S * 1000);

    let stopped = false;
    return () => {
      if (stopped) return;
      stopped = true;
      window.clearInterval(id);
      const t = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      } catch {
        /* ignore */
      }
      live.forEach((o) => {
        try {
          o.stop(t + 0.6);
        } catch {
          /* already stopped */
        }
      });
      window.setTimeout(() => {
        try {
          void ctx.close();
        } catch {
          /* ignore */
        }
      }, 800);
    };
  } catch {
    try {
      void ctx.close();
    } catch {
      /* ignore */
    }
    return () => {};
  }
}
