import { useEffect, useRef, useState } from 'react';
import { onVoice, loudness, voice } from '../lib/voice.js';
import { calm, hey, mumble } from '../lib/sfx.js';

// One mouth, drawn from a single number: how open it is (0 to 1).
export function shape(o, grin = 0.5) {
  const cy = 62 - grin * 8 + o * 4, up = 60 - o * 20, low = 72 + grin * 10 + o * 62;
  return {
    lips: `M10 ${cy}C40 ${up - 30} 76 ${up - 30} 100 ${up - 14}C124 ${up - 30} 160 ${up - 30} 190 ${cy}C160 ${low + 30} 40 ${low + 30} 10 ${cy}Z`,
    gap: `M26 ${cy + 2}C60 ${up + 2} 140 ${up + 2} 174 ${cy + 2}C146 ${low + 4} 54 ${low + 4} 26 ${cy + 2}Z`,
    tongue: cy + (low - cy) * 0.75 + 12, teeth: cy + (up - cy) * 0.75 + o * 21 - 22,
  };
}
let uid = 0;
/** Lip-syncs with its side's voice. A zipped mouth is someone who hasn't spoken yet. */
export default function Mouth({ side, zipped = false, grin = 0.5, still = false, act = false, rest = 0, onTap, cursor }) {
  const [id] = useState(() => `m${++uid}`);
  const lips = useRef(null), gap = useRef(null), clip = useRef(null), tongue = useRef(null), teeth = useRef(null), btn = useRef(null), open = useRef(rest);
  useEffect(() => {
    let raf, timer, now = open.current, live = true;
    const draw = (o) => { open.current = o; const s = shape(o, grin);
      lips.current?.setAttribute('d', s.lips); gap.current?.setAttribute('d', s.gap); clip.current?.setAttribute('d', s.gap);
      tongue.current?.setAttribute('cy', s.tongue); teeth.current?.setAttribute('height', Math.max(0, s.teeth)); };
    const glide = (goal, ms = 160) => new Promise((done) => { const from = now, t0 = performance.now(); cancelAnimationFrame(raf);
      (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)); now = from + (goal - from) * (1 - (1 - k) ** 3); draw(now); if (k < 1 && live) raf = requestAnimationFrame(f); else done(); })(t0); });
    const talk = () => { const goal = Math.min(1, loudness() * 1.5) * (1 - rest / 3) + rest / 3; now += (goal - now) * (goal > now ? 0.55 : 0.28); draw(now); raf = requestAnimationFrame(talk); };
    draw(now);
    btn.current.poke = async () => { await glide(1, 110); await glide(rest, 260); };
    if (calm()) return () => { live = false; };
    if (act) { const chat = async () => { while (live) { await glide(Math.random() > 0.25 ? 0.3 + Math.random() * 0.7 : 0.04 + rest / 5, 110); await new Promise((ok) => setTimeout(ok, 30 + Math.random() * 90)); } }; chat(); return () => { live = false; cancelAnimationFrame(raf); }; }
    const off = onVoice((v) => { cancelAnimationFrame(raf); if (v.on && v.side === side && !zipped) talk(); else glide(rest, 220); });
    glide(rest, 220);
    // While nobody speaks, it shifts now and then, like someone about to say something.
    const idle = async () => { if (!voice.on && !zipped && !document.hidden) { await glide(rest ? rest - 0.5 : 0.16 + Math.random() * 0.22, rest ? 90 : 220); if (!voice.on && live) await glide(rest, 320); } if (live) timer = setTimeout(idle, 3500 + Math.random() * 4500); };
    timer = setTimeout(idle, 1800 + Math.random() * 2500);
    return () => { live = false; off(); clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [side, zipped, grin, act, rest]);
  const tap = () => {
    if (onTap) return onTap();
    if (zipped) { mumble(); btn.current.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], 380); }
    else if (!voice.on) { hey(); btn.current.poke?.(); }
  };
  const s = shape(rest, grin);
  const Tag = still ? 'span' : 'button';
  return <Tag {...(still ? {} : { type: 'button', onClick: tap, tabIndex: -1 })} data-cursor={still ? undefined : cursor || (zipped ? 'Zipped until you speak' : 'Poke me')} className={`mouth ${side} ${zipped ? 'zipped' : ''}`} ref={btn} aria-hidden="true">
    <svg viewBox="0 0 200 172">
      <defs><clipPath id={id}><path ref={clip} d={s.gap} /></clipPath></defs>
      <path ref={lips} className="lips" d={s.lips} />
      <path ref={gap} className="gap" d={s.gap} />
      <g clipPath={`url(#${id})`}><ellipse ref={tongue} className="tongue" cx="104" cy={s.tongue} rx="46" ry="30" /><rect ref={teeth} className="teeth" x="44" y="22" width="112" height="0" rx="9" /></g>
      <g className="zip"><path className="track" d="M16 66Q100 84 184 66" /><g className="pull"><rect x="-9" y="-11" width="18" height="22" rx="5" /><rect x="-5" y="10" width="10" height="28" rx="5" /></g></g>
    </svg></Tag>;
}
