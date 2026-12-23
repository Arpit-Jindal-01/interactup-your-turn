import { useEffect, useRef, useState } from 'react';
import Mouth from './Mouth.jsx';
import { Wave } from './Take.jsx';
import { SAMPLES } from '../data/samples.js';
import { calm } from '../lib/sfx.js';

const STEPS = [
  ['Listen', 'Someone makes a point in 30 seconds. Play it, or read the words.'],
  ['Answer', 'Take the other side. A countdown settles you, and prompts keep you going.'],
  ['Send', 'Your private link goes to a friend. They hear you, and then it’s their turn.'],
];
const TIME = 5200;
function Scene({ i }) {
  const [t, setT] = useState(0);
  useEffect(() => { setT(0); const a = setTimeout(() => setT(1), 900), b = setTimeout(() => setT(2), 1700); return () => { clearTimeout(a); clearTimeout(b); }; }, [i]);
  if (i === 0) return <div className="scene s0"><Mouth still act side="for" /><Wave peaks={SAMPLES[0].takes[0].peaks} at={1} /><p>“If a lecture is good, people come.”</p></div>;
  if (i === 1) return <div className="scene s1"><Mouth still act={t === 2} zipped={t === 0} side="against" /><b key={t}>{t < 2 ? 'Breathe in.' : '0:30'}</b><p>{t < 2 ? 'You’ve got this.' : 'Say which side you’re on.'}</p></div>;
  return <div className="scene s2"><p className="msg">“College attendance should be optional.” I’ve argued against. You get 30 seconds to change my mind.</p><p className="msg back" key={t > 0}>{t > 0 ? 'Oh, it’s on.' : '…'}</p><Mouth still act={t > 0} side="for" /></div>;
}
export default function Steps() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const box = useRef(null), touched = useRef(false);
  useEffect(() => {
    if (calm()) return;
    const io = new IntersectionObserver(([e]) => setAuto(e.isIntersecting && !touched.current), { threshold: 0.5 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => { if (!auto) return; const t = setTimeout(() => setI((x) => (x + 1) % 3), TIME); return () => clearTimeout(t); }, [auto, i]);
  const pick = (k) => { touched.current = true; setAuto(false); setI(k); };
  return <section className="steps" ref={box}><div><h2>Three moves, one minute</h2>
    <ol>{STEPS.map(([a, b], k) => <li key={a}><button aria-current={i === k ? 'step' : undefined} onClick={() => pick(k)}><b>{a}</b><span>{b}</span><i className={auto && i === k ? 'run' : ''} style={{ animationDuration: TIME + 'ms' }} aria-hidden="true" /></button></li>)}</ol></div>
    <div className={`show c${i}`} aria-hidden="true"><Scene key={i} i={i} /></div></section>;
}
