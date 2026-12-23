// Small sounds, made in the browser. They only ever answer a tap, and can be muted.
import { audioContext, voice } from './voice.js';
const key = 'sound';
let on = (() => { try { return localStorage.getItem(key) !== 'off'; } catch { return true; } })();
export const soundOn = () => on;
export const setSound = (v) => { on = v; try { localStorage.setItem(key, v ? 'on' : 'off'); } catch { /* fine */ } };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function tone(freq, { to = freq, time = 0.28, type = 'triangle', gain = 0.16, at = 0 } = {}) {
  if (!on || voice.on) return; // never talk over a speaker or into a recording
  const c = audioContext(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + time);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + time + 0.02);
}
const SCALE = [0, 2, 4, 7, 9];
export const note = (i) => tone(196 * 2 ** ((SCALE[i % 5] + 12 * Math.floor((i % 15) / 5)) / 12), { time: 0.42 });
export const tick = (last) => tone(last ? 784 : 392, { time: last ? 0.3 : 0.13, type: 'sine', gain: 0.2 });
export const zip = () => { for (let i = 0; i < 9; i++) tone(240 + i * 70, { time: 0.035, type: 'square', gain: 0.035, at: i * 0.045 }); };
export const mumble = () => { tone(150, { to: 120, time: 0.16, type: 'sine', gain: 0.25 }); tone(170, { to: 110, time: 0.2, type: 'sine', gain: 0.25, at: 0.15 }); };
export const hey = () => tone(220, { to: 520, time: 0.2, type: 'sawtooth', gain: 0.06 });
export const cheer = () => [0, 4, 7, 12].forEach((s, i) => tone(330 * 2 ** (s / 12), { at: i * 0.08, time: 0.35 }));

/** A burst of sound bars in the two sides' colours. */
export function burst(x = innerWidth / 2, y = innerHeight / 2) {
  if (calm()) return;
  const cv = Object.assign(document.createElement('canvas'), { className: 'burst', width: innerWidth, height: innerHeight });
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const g = cv.getContext('2d'), colours = ['#00616b', '#d4145a', '#ffb800', '#7fd6cf', '#ff9cc0'];
  const bits = Array.from({ length: 90 }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 9 + Math.random() * 15;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, h: 12 + Math.random() * 34, r: Math.random() * 6, s: (Math.random() - 0.5) * 0.35, c: colours[i % 5] }; });
  let n = 0;
  (function step() {
    g.clearRect(0, 0, cv.width, cv.height);
    for (const b of bits) { b.vy += 0.5; b.vx *= 0.985; b.x += b.vx; b.y += b.vy; b.r += b.s;
      g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.beginPath(); g.roundRect(-4, -b.h / 2, 8, b.h, 4); g.fill(); g.restore(); }
    if (n++ < 130) requestAnimationFrame(step); else cv.remove();
  })();
}
