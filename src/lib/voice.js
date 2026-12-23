// One shared "voice bus": whoever is speaking (player or microphone) feeds it,
// and the headline reads from it.
let ctx, node, source, buf;
const listeners = new Set();
export const voice = { side: null, on: false };

export function audioContext() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
const emit = () => listeners.forEach((f) => f({ ...voice }));
export const onVoice = (f) => (listeners.add(f), () => listeners.delete(f));

export function speak(src, side) {
  const c = audioContext();
  hush();
  node = c.createAnalyser();
  node.fftSize = 256;
  node.smoothingTimeConstant = 0.72;
  buf = new Uint8Array(node.frequencyBinCount);
  source = src;
  src.connect(node);
  voice.side = side; voice.on = true;
  emit();
}
export function hush(src) {
  if (src && src !== source) return;
  if (source && node) { try { source.disconnect(node); } catch { /* already gone */ } }
  source = node = null;
  voice.on = false; voice.side = null;
  emit();
}
/** n levels from 0 to 1, spread over the range where speech lives. */
export function levels(n) {
  const out = new Array(n).fill(0);
  if (!node) return out;
  node.getByteFrequencyData(buf);
  for (let i = 0; i < n; i++) {
    const k = 1 + Math.floor(((i * 7) % n) / n * 34); // shuffled so neighbours differ
    out[i] = Math.max(0, buf[k] / 255 - 0.25) / 0.75;
  }
  return out;
}
export function loudness() {
  const l = levels(16);
  return Math.min(1, (l.reduce((a, b) => a + b, 0) / 16) * 1.8);
}

let current;
export function play(url, side, { onEnd, onTime }) {
  current?.stop();
  const el = new Audio(url);
  const c = audioContext();
  const src = c.createMediaElementSource(el);
  src.connect(c.destination);
  let live = true;
  const stop = (ended = false) => {
    if (!live) return;
    live = false; el.pause(); hush(src); src.disconnect();
    if (current === me) current = null;
    onEnd?.(ended === true);
  };
  const me = { stop };
  current = me;
  el.ontimeupdate = () => live && onTime?.(el.currentTime / (el.duration || 30));
  el.onended = () => stop(true);
  el.onerror = () => stop();
  speak(src, side);
  el.play().catch(() => stop());
  return me;
}
export const stopAll = () => current?.stop();
