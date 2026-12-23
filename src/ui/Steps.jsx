import { useEffect, useRef, useState } from 'react';
import Mouth, { shape } from './Mouth.jsx';
import { Wave } from './Take.jsx';
import { SAMPLES } from '../data/samples.js';
import { calm } from '../lib/sfx.js';

const STEPS = [
  ['Listen', 'Someone makes a point in 30 seconds. Play it, or read the words.'],
  ['Answer', 'Take the other side. A countdown settles you, and prompts keep you going.'],
  ['Send', 'Your private link goes to a friend. They hear you, and then it’s their turn.'],
];
function Scene({ i }) {
  const [t, setT] = useState(0);
  useEffect(() => { const a = setTimeout(() => setT(1), 700), b = setTimeout(() => setT(2), 1500); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  if (i === 0) return <div className="scene s0"><Mouth still act side="for" /><Wave peaks={SAMPLES[0].takes[0].peaks} at={1} /></div>;
  if (i === 1) return <div className="scene s1"><Mouth still act={t === 2} zipped={t === 0} side="against" /><b key={t}>{t < 2 ? 'Breathe in.' : '0:30'}</b></div>;
  return <div className="scene s2"><p className="msg">“College attendance should be optional.” I’ve argued against. You get 30 seconds to change my mind.</p><p className="msg back" key={t > 0}>{t > 0 ? 'Oh, it’s on.' : '…'}</p></div>;
}
const clamp = (x) => Math.min(1, Math.max(0, x)), ease = (x) => 1 - (1 - x) ** 3;

/** Scroll opens a mouth, takes you inside it, and tells you how a turn works. */
export default function Tale() {
  const [still] = useState(calm);
  const [i, setI] = useState(0);
  const [inside, setInside] = useState(still);
  const box = useRef(null), lips = useRef(null), gap = useRef(null), clip = useRef(null), tongue = useRef(null), teeth = useRef(null), g = useRef(null), svg = useRef(null);
  const DIVE = 1; // screens of scrolling before the story starts
  useEffect(() => {
    if (still) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      if (!box.current) return;
      const w = innerWidth, h = innerHeight, r = box.current.getBoundingClientRect();
      if (r.top > h || r.bottom < 0) return;
      const y = -r.top / h, p = clamp((y + 0.35) / (DIVE + 0.35));
      const o = ease(clamp(p / 0.6)), z = clamp((p - 0.35) / 0.65);
      const s = shape(o, 0.5), s0 = Math.min((w * 0.8) / 200, (h * 0.62) / 150), s1 = Math.max(h / 30, w / 100) * 1.15;
      const k = s0 * Math.exp(z * z * Math.log(s1 / s0)), m = ease(z);
      svg.current.setAttribute('viewBox', `0 0 ${w} ${h}`);
      g.current.setAttribute('transform', `translate(${w / 2} ${h * (0.6 - 0.1 * m)}) scale(${k}) translate(-100 ${-(72 + 12 * m)})`);
      lips.current.setAttribute('d', s.lips); gap.current.setAttribute('d', s.gap); clip.current.setAttribute('d', s.gap);
      tongue.current.setAttribute('cy', s.tongue); teeth.current.setAttribute('height', Math.max(0, s.teeth));
      setInside(y > DIVE - 0.12); setI(Math.min(2, Math.max(0, Math.floor((y - DIVE) / 0.7))));
    };
    const go = () => { raf ||= requestAnimationFrame(draw); };
    draw(); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go); };
  }, [still]);
  const pick = (k) => { if (still) return setI(k); scrollTo({ top: box.current.getBoundingClientRect().top + scrollY + innerHeight * (DIVE + 0.7 * k + 0.3), behavior: 'smooth' }); };
  return <section className={`tale ${still ? 'still' : ''} ${inside ? 'inside' : ''}`} ref={box}><div className="pin">
    {!still && <><h2 className="open-up">First, open your mouth.</h2>
      <svg ref={svg} aria-hidden="true"><defs><clipPath id="dive"><path ref={clip} /></clipPath></defs><g ref={g}><path ref={lips} fill="var(--against)" /><path ref={gap} fill="var(--ink)" />
        <g clipPath="url(#dive)"><ellipse ref={tongue} cx="104" rx="46" ry="30" fill="var(--tongue)" /><rect ref={teeth} x="44" y="22" width="112" rx="9" fill="#fff" /></g></g></svg></>}
    <div className="story" inert={!inside}><ol>{STEPS.map(([a, b], k) => <li key={a}><button aria-current={i === k ? 'step' : undefined} onClick={() => pick(k)}><b>{a}</b><span>{b}</span></button></li>)}</ol>
      <div className="show" aria-hidden="true">{inside && <Scene key={i} i={i} />}</div></div></div></section>;
}
