/**
 * guitarStrum — a synthesized, gentle "acoustic-ish" strum built entirely with
 * the Web Audio API. No audio files are shipped or referenced (works offline in
 * a static build). Must be invoked from a user gesture so autoplay policies
 * allow it. Mirrors the guard style of andyShout.ts.
 *
 * COPYRIGHT-SAFE: this is a generic, pleasant Dm/G-flavoured chord arpeggio —
 * NOT a melody and NOT the actual song the character pretends to perform. It's
 * just "a person picked up a guitar and strummed once" as sound.
 *
 * Recipe: 6 plucked strings (a triangle body + a soft sine sub per string) with
 * fast decay envelopes, staggered ~40ms so they read as a downstrum, run through
 * a gentle lowpass so it sounds wooden rather than buzzy. A second, softer strum
 * follows so it feels like a real "…and again".
 */
export function playGuitarStrum(): void {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return; // no-op if Web Audio is unavailable

    const ctx = new AudioCtx();
    // Resume in case the context starts suspended (must be inside a gesture).
    if (ctx.state === 'suspended') void ctx.resume();

    // Warm, wooden tone: a shared lowpass tames the pluck transients.
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2400;
    tone.Q.value = 0.5;

    const master = ctx.createGain();
    master.gain.value = 0.5;
    tone.connect(master).connect(ctx.destination);

    // A pleasant open-ish Dm(add9)/G shape — a chord, never a tune.
    const CHORD = [146.83, 220.0, 293.66, 349.23, 440.0, 587.33]; // D3 A3 D4 F4 A4 D5

    /** One plucked string: triangle body + soft sine sub, quick decay. */
    const pluck = (freq: number, at: number, gain: number) => {
      const body = ctx.createOscillator();
      body.type = 'triangle';
      body.frequency.value = freq;

      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.value = freq / 2;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.35;
      sub.connect(subGain);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(gain, at + 0.008); // fast attack
      env.gain.exponentialRampToValueAtTime(0.0001, at + 0.9); // pluck decay

      body.connect(env);
      subGain.connect(env);
      env.connect(tone);

      body.start(at);
      sub.start(at);
      body.stop(at + 0.95);
      sub.stop(at + 0.95);
    };

    const now = ctx.currentTime;
    const STRUM_STAGGER = 0.04; // ~40ms between strings → a downstrum feel

    // First strum.
    CHORD.forEach((f, i) => pluck(f, now + i * STRUM_STAGGER, 0.32));
    // A softer second strum, a beat later.
    const second = now + 0.55;
    CHORD.forEach((f, i) => pluck(f, second + i * STRUM_STAGGER, 0.2));

    // Free resources once the strum has rung out.
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 2200);
  } catch {
    // Swallow — an easter egg must never break the app.
  }
}

/**
 * startGuitarLoop — a gentle, endlessly-looping "campfire" strum for as long as
 * the Dan overlay is open. Returns a `stop()` function; call it on close.
 *
 * COPYRIGHT-SAFE: like {@link playGuitarStrum}, this is a generic acoustic chord
 * pattern — it slowly alternates between two pleasant open-ish shapes (an
 * Am(add9)-ish and a G-ish voicing). It is NOT a melody and NOT the tune of any
 * real song; there are no lyrics. Just "someone quietly noodling on a guitar".
 *
 * Must be invoked from a user gesture so autoplay policies allow it. Wrapped in
 * try/catch; if Web Audio is unavailable it returns a no-op stop function so the
 * caller can always call stop() safely.
 */
export function startGuitarLoop(): () => void {
  // Guard against stacking: if a previous loop is still running (caller forgot
  // to stop it), stop it before starting a new one so only one ever plays.
  if (activeLoopStop) activeLoopStop();

  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return () => {}; // no-op stop if Web Audio is unavailable

    const ctx = new AudioCtx();
    // Resume in case the context starts suspended (must be inside a gesture).
    if (ctx.state === 'suspended') void ctx.resume();

    // Warm, wooden tone: a shared lowpass tames the pluck transients.
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2200;
    tone.Q.value = 0.5;

    const master = ctx.createGain();
    master.gain.value = 0.42; // modest — audible but never harsh
    tone.connect(master).connect(ctx.destination);

    // Two pleasant, generic open-ish chord shapes — a relaxed back-and-forth,
    // never a tune.
    const CHORD_A = [110.0, 164.81, 220.0, 261.63, 329.63, 440.0]; // A2 E3 A3 C4 E4 A4
    const CHORD_B = [98.0, 146.83, 196.0, 246.94, 293.66, 392.0]; // G2 D3 G3 B3 D4 G4

    // Track live oscillators so stop() can silence them immediately.
    const liveNodes = new Set<OscillatorNode>();

    /** One plucked string: triangle body + soft sine sub, quick decay. */
    const pluck = (freq: number, at: number, gain: number) => {
      const body = ctx.createOscillator();
      body.type = 'triangle';
      body.frequency.value = freq;

      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.value = freq / 2;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.3;
      sub.connect(subGain);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(gain, at + 0.01); // soft attack
      env.gain.exponentialRampToValueAtTime(0.0001, at + 1.4); // natural decay

      body.connect(env);
      subGain.connect(env);
      env.connect(tone);

      const stopAt = at + 1.5;
      body.start(at);
      sub.start(at);
      body.stop(stopAt);
      sub.stop(stopAt);

      liveNodes.add(body);
      liveNodes.add(sub);
      const forget = () => {
        liveNodes.delete(body);
        liveNodes.delete(sub);
      };
      body.onended = forget;
      sub.onended = forget;
    };

    const STRUM_STAGGER = 0.04; // ~40ms between strings → a downstrum feel

    let useA = true;
    const strumOnce = () => {
      // Bail if the context has been torn down between schedules.
      if (ctx.state === 'closed') return;
      const now = ctx.currentTime;
      const chord = useA ? CHORD_A : CHORD_B;
      useA = !useA;
      chord.forEach((f, i) => pluck(f, now + i * STRUM_STAGGER, 0.26));
    };

    // Strum once immediately, then keep a relaxed ~2.4s cadence.
    strumOnce();
    const intervalId = window.setInterval(strumOnce, 2400);

    let stopped = false;
    const stop = () => {
      if (stopped) return; // calling stop twice must be safe
      stopped = true;
      if (activeLoopStop === stop) activeLoopStop = null;
      try {
        window.clearInterval(intervalId);
        // Quick fade so it never clicks off.
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        // Stop + disconnect any still-ringing strings.
        liveNodes.forEach((n) => {
          try {
            n.onended = null;
            n.stop();
            n.disconnect();
          } catch {
            /* already stopped */
          }
        });
        liveNodes.clear();
        // Close the context shortly after the fade so nothing lingers.
        window.setTimeout(() => {
          void ctx.close().catch(() => {});
        }, 180);
      } catch {
        void ctx.close().catch(() => {});
      }
    };

    activeLoopStop = stop;
    return stop;
  } catch {
    // Swallow — an easter egg must never break the app.
    return () => {};
  }
}

/** The stop fn of the currently-running loop, so a fresh start can't stack. */
let activeLoopStop: (() => void) | null = null;
