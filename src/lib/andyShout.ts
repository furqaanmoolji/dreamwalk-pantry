/**
 * andyShout — a synthesized, comedic "AAARGH!" rage yell built entirely with the
 * Web Audio API. No audio files are shipped or referenced (works offline in a
 * static build). Must be invoked from a user gesture so autoplay policies allow it.
 *
 * Recipe: a sawtooth oscillator (with a gritty square layer) does a fast
 * rising-then-falling pitch sweep (~180Hz → 600Hz → ~120Hz), layered with a
 * short band-pass-filtered white-noise burst for rasp, under a quick gain
 * envelope (~15ms attack, exponential decay to silence).
 */
export function playAndyShout(): void {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return; // no-op if Web Audio is unavailable

    const ctx = new AudioCtx();
    // Resume in case the context starts suspended (must be inside a gesture).
    if (ctx.state === 'suspended') void ctx.resume();

    const now = ctx.currentTime;
    const dur = 1.0;

    // --- Master gain envelope: ~15ms attack, exponential decay to silence ---
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.5, now + 0.015);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    master.connect(ctx.destination);

    // --- Primary oscillator: sawtooth rising-then-falling sweep ---
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(120, now + dur);
    osc.connect(master);

    // --- Gritty square sub-layer, an octave-ish below, for body ---
    const grit = ctx.createOscillator();
    grit.type = 'square';
    grit.frequency.setValueAtTime(90, now);
    grit.frequency.exponentialRampToValueAtTime(300, now + 0.25);
    grit.frequency.exponentialRampToValueAtTime(70, now + dur);
    const gritGain = ctx.createGain();
    gritGain.gain.value = 0.22;
    grit.connect(gritGain).connect(master);

    // --- Short band-passed white-noise burst for the raspy "shout" texture ---
    const noiseLen = Math.floor(ctx.sampleRate * 0.35);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const noiseData = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) noiseData[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 900;
    noiseFilter.Q.value = 0.7;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    noise.connect(noiseFilter).connect(noiseGain).connect(ctx.destination);

    osc.start(now);
    grit.start(now);
    noise.start(now);
    osc.stop(now + dur);
    grit.stop(now + dur);
    noise.stop(now + 0.35);

    // Free resources once the yell has finished.
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, (dur + 0.25) * 1000);
  } catch {
    // Swallow — an easter egg must never break the app.
  }
}
