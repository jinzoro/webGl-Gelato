let AC = null, muted = false;
export function tone(f0, f1, dur, type = 'sine', vol = 0.1, delay = 0) {
  if (muted) return;
  try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  if (AC.state === 'suspended') AC.resume();
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  pop:   (f = 420) => tone(f, f * 0.4, 0.14, 'sine', 0.13),
  tick:  () => tone(900, 700, 0.05, 'square', 0.03),
  whoosh: () => { tone(140, 1100, 0.55, 'sawtooth', 0.025); tone(900, 120, 0.6, 'sine', 0.04, 0.2); },
  chime: (n = 3) => [0, 4, 7, 12].slice(0, n + 1).forEach((s, i) => tone(520 * 2 ** (s / 12), 520 * 2 ** (s / 12), 0.2, 'triangle', 0.09, i * 0.07)),
  plop:  () => tone(300, 90, 0.18, 'triangle', 0.14),
};
export const toggleMute = () => (muted = !muted);
export const isMuted = () => muted;
