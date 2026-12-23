import { useEffect, useMemo, useRef } from 'react';
import { onVoice, levels, voice } from '../lib/voice.js';
import { calm, note } from '../lib/sfx.js';

/**
 * Big type you can play. It moves with whoever is speaking, rises around the
 * cursor, and rings when tapped.
 */
export function useLiveLetters(ref, text, intro) {
  useEffect(() => {
    const el = ref.current;
    if (calm()) return onVoice((v) => { el.dataset.side = v.side || ''; });
    const L = [...el.querySelectorAll('i')], N = L.length;
    const goal = new Float32Array(N), now = new Float32Array(N), speed = new Float32Array(N);
    const waves = [];
    let raf = 0, spots = null, mouse = null;
    const measure = () => { spots = L.map((l) => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + scrollY, r.height]; }); };
    const forget = () => { spots = null; };
    function frame(t) {
      const v = voice.on ? levels(N) : null;
      goal.fill(0);
      if (v) goal.set(v);
      else if (mouse && spots) spots.forEach(([x, y, h], i) => { const d = Math.hypot(x - mouse[0], (y - mouse[1]) * 1.3) / (h * 0.9); goal[i] = Math.exp(-d * d) * 0.95; });
      for (let w = waves.length - 1; w >= 0; w--) { const age = (t - waves[w][1]) / 1000; if (age > 1) { waves.splice(w, 1); continue; }
        for (let i = 0; i < N; i++) { const d = Math.abs(i - waves[w][0]) - age * 26; goal[i] += Math.exp(-d * d / 3) * (1 - age); } }
      let moving = !!v || !!waves.length;
      for (let i = 0; i < N; i++) {
        speed[i] = (speed[i] + (goal[i] - now[i]) * (v ? 0.5 : 0.2)) * (v ? 0.45 : 0.76);
        now[i] += speed[i];
        if (Math.abs(speed[i]) > 0.002 || Math.abs(goal[i] - now[i]) > 0.004) moving = true;
        L[i].style.transform = Math.abs(now[i]) > 0.004 ? `scaleY(${1 + now[i] * 0.42})` : '';
      }
      raf = moving ? requestAnimationFrame(frame) : 0;
    }
    const wake = () => { raf ||= requestAnimationFrame(frame); };
    const move = (e) => { if (e.pointerType !== 'mouse') return; spots || measure(); mouse = [e.clientX, e.clientY + scrollY]; wake(); };
    const leave = () => { mouse = null; wake(); };
    const tap = (e) => { const i = L.indexOf(e.target.closest('i')); if (i < 0) return; note(i); waves.push([i, performance.now()]); wake(); };
    const off = onVoice((v) => { el.dataset.side = v.side || ''; wake(); });
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave); el.addEventListener('click', tap);
    addEventListener('resize', forget);
    if (intro) L.forEach((l, i) => l.animate([{ transform: 'translateY(60%) scaleY(.1)', opacity: 0 }, { transform: 'translateY(0) scaleY(1.28)', opacity: 1, offset: 0.55 }, { transform: 'scaleY(.93)', offset: 0.8 }, { transform: 'none' }], { duration: 620, delay: i * 17, easing: 'ease-out', fill: 'backwards' }));
    return () => { off(); cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.removeEventListener('click', tap); removeEventListener('resize', forget); };
  }, [text, intro]);
}
export function Letters({ text }) {
  const words = useMemo(() => text.split(' '), [text]);
  return <><span className="sr">{text}</span><span aria-hidden="true">{words.map((w, i) => <span key={i}><b>{[...w].map((c, j) => <i key={j}>{c}</i>)}</b>{' '}</span>)}</span></>;
}
export default function Headline({ text, hi, intro = false, preview = false }) {
  const ref = useRef(null);
  useLiveLetters(ref, text, intro);
  const Tag = preview ? 'p' : 'h1';
  return <div className="topic"><Tag ref={ref} className="headline"><Letters text={text} /></Tag>{hi && <p className="hindi" lang="hi">{hi}</p>}</div>;
}
export function LiveLine({ text, className }) {
  const ref = useRef(null);
  useLiveLetters(ref, text, false);
  return <p ref={ref} className={`live-line ${className}`}><Letters text={text} /></p>;
}
