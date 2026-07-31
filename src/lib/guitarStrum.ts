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
