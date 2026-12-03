// Efeitos sonoros sintetizados via WebAudio (curtos, suaves e variados).
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let vol = 0.7;
let enabled = true;
let vib = true;

export function configAudio(v: number, on: boolean, vibrate: boolean) {
  vol = v; enabled = on; vib = vibrate;
  if (master) master.gain.value = vol;
}
function ac() {
  if (!enabled || vol <= 0) return null;
  if (!ctx) {
    const C = window.AudioContext || (window as any).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  master!.gain.value = vol;
  return ctx;
}
function tone(freq: number, at: number, dur: number, type: OscillatorType, gain: number, slide = 0) {
  const c = ctx!;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  const t = c.currentTime + at;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master!);
  o.start(t); o.stop(t + dur + 0.02);
}
const PENT = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
let combo = 0, lastPaint = 0;
const buzz = (ms: number) => { if (vib && navigator.vibrate) try { navigator.vibrate(ms); } catch { /* */ } };

export const sfx = {
  click() { if (!ac()) return; tone(660, 0, 0.05, 'triangle', 0.12, 1.15); },
  select() { if (!ac()) return; tone(520, 0, 0.06, 'triangle', 0.14, 1.35); tone(780, 0.03, 0.05, 'sine', 0.07); },
  paint() {
    const now = performance.now();
    combo = now - lastPaint < 1100 ? combo + 1 : 0;
    lastPaint = now;
    buzz(6);
    if (!ac()) return;
    const p = combo % 14;
    const f = PENT[p < 8 ? p : 14 - p];
    tone(f, 0, 0.16, 'triangle', 0.2);
    tone(f * 2, 0, 0.07, 'sine', 0.05);
    tone(180, 0, 0.04, 'square', 0.03, 0.5);
  },
  wrong() { buzz(18); if (!ac()) return; tone(170, 0, 0.12, 'sine', 0.16, 0.6); },
  undo() { if (!ac()) return; tone(520, 0, 0.09, 'triangle', 0.1, 0.7); },
  hint() { if (!ac()) return; [880, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.18, 'sine', 0.1)); },
  region() { buzz(20); if (!ac()) return; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.07, 0.22, 'triangle', 0.16)); },
  complete() {
    buzz(60);
    if (!ac()) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => { tone(f, i * 0.11, 0.5, 'triangle', 0.18); tone(f * 2, i * 0.11, 0.35, 'sine', 0.05); });
    [1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => tone(f, 0.75 + i * 0.06, 0.7, 'sine', 0.1));
  },
  level() { if (!ac()) return; [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => tone(f, i * 0.08, 0.3, 'square', 0.06)); },
};
