/* Gentle synthesized chime using the Web Audio API (no audio files). */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctx();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function playNote(freq: number, start: number, duration: number, vol = 0.15) {
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, c.currentTime + start);
  gain.gain.linearRampToValueAtTime(vol, c.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + start + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + duration + 0.1);
}

/** Soft two-note chime when a focus slot ends. */
export function chimeSlotComplete() {
  playNote(659.25, 0, 0.6);
  playNote(880, 0.15, 0.8);
}

/** Rising three-note chime for the long break / full cycle. */
export function chimeCycleComplete() {
  playNote(523.25, 0, 0.5);
  playNote(659.25, 0.18, 0.5);
  playNote(783.99, 0.36, 0.9);
}

/** Descending gentle chime when a break ends, back to focus. */
export function chimeBreakOver() {
  playNote(783.99, 0, 0.5);
  playNote(587.33, 0.18, 0.8);
}
