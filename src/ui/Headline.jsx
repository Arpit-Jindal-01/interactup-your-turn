import { useEffect, useMemo, useRef } from 'react';
import { onVoice, levels } from '../lib/voice.js';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The headline is the meter: its letters stand up with the voice that's speaking. */
export default function Headline({ text, hi, intro = false }) {
  const ref = useRef(null);
  const words = useMemo(() => text.split(' '), [text]);
  useEffect(() => {
    const el = ref.current;
    if (calm()) return onVoice((v) => { el.dataset.side = v.side || ''; });
    const letters = [...el.querySelectorAll('i')];
    const set = (l, v) => { l.style.transform = v > 0.01 ? `scaleY(${1 + v * 0.42})` : ''; };
    let raf, t0;
    const loop = () => { const v = levels(letters.length); letters.forEach((l, i) => set(l, v[i])); raf = requestAnimationFrame(loop); };
    const wave = (t) => { // one pass when the page opens, then still
      t0 ||= t; const x = (t - t0) / 1100;
      letters.forEach((l, i) => { const d = x * 1.4 - 0.2 - i / letters.length; set(l, Math.exp(-(d * d) / 0.012)); });
      if (x < 1) raf = requestAnimationFrame(wave); else letters.forEach((l) => set(l, 0));
    };
    if (intro) raf = requestAnimationFrame(wave);
    const off = onVoice((v) => {
      el.dataset.side = v.side || '';
      cancelAnimationFrame(raf);
      if (v.on) loop(); else letters.forEach((l) => set(l, 0));
    });
    return () => { off(); cancelAnimationFrame(raf); };
  }, [text, intro]);
  return <div className="topic">
    <h1 ref={ref} className="headline"><span className="sr">{text}</span>
      <span aria-hidden="true">{words.map((w, i) => <span key={i}><b>{[...w].map((c, j) => <i key={j}>{c}</i>)}</b>{' '}</span>)}</span></h1>
    {hi && <p className="hindi" lang="hi">{hi}</p>}
  </div>;
}
