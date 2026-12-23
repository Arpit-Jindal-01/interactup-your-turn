import { useEffect, useMemo, useRef, useState } from 'react';
import { calm } from '../lib/sfx.js';
import { useLiveLetters } from './Headline.jsx';
import { useDuet } from './Duet.jsx';
import Mouth from './Mouth.jsx';

const lines = (t) => t.text?.split(/(?<=[.?!])\s+/).filter((s) => s.length < 64) || [];
const L = ({ t }) => [...t].map((c, i) => <i key={i}>{c}</i>);

/** The two O's are the two sides. They argue in captions until you ask to hear them. */
export default function Hero({ takes, onRecord }) {
  const box = useRef(null), h1 = useRef(null), next = useRef(0);
  const [seen, setSeen] = useState(true);
  const [msgs, setMsgs] = useState([]);
  const [chat, setChat] = useState(null);
  const d = useDuet(takes);
  const script = useMemo(() => {
    const a = lines(takes[0]).map((text) => ({ side: takes[0].side, text })), b = lines(takes[1]).map((text) => ({ side: takes[1].side, text }));
    return a.flatMap((x, i) => (b[i] ? [x, b[i]] : [x]));
  }, [takes]);
  const say = (m) => setMsgs((l) => (l.at(-1)?.text === m.text ? l : [...l.slice(-2), { ...m, k: ++next.current }]));
  useLiveLetters(h1, 'hero', true);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.15 }); io.observe(box.current); return () => io.disconnect(); }, []);

  // Nobody is playing: trade lines silently.
  const idle = d.now < 0 && seen;
  useEffect(() => {
    if (!idle || !script.length) return;
    if (calm()) { setMsgs(script.slice(0, 2).map((m, k) => ({ ...m, k }))); return; }
    let i = 0, t, q;
    const turn = () => { const m = script[i++ % script.length]; setChat(m.side); say(m); q = setTimeout(() => setChat(null), 900 + m.text.length * 22); t = setTimeout(turn, 3300); };
    t = setTimeout(turn, 900);
    return () => { clearTimeout(t); clearTimeout(q); setChat(null); };
  }, [idle, script]);
  // Somebody is: caption what they say.
  const t = d.take, all = t?.text?.split(/(?<=[.?!])\s+/) || [];
  const line = all[Math.min(all.length - 1, Math.floor(d.at * all.length))];
  useEffect(() => { if (line) say({ side: t.side, text: line }); }, [line]);

  const talking = t?.side || chat;
  const O = (side) => <span className={`o ${side} ${talking === side ? 'on' : ''}`}><s /><s /><s />
    <Mouth side={side} rest={1} act={!t && chat === side} cursor="Hear me out" onTap={() => { const i = takes.findIndex((x) => x.side === side); d.now === i ? d.stop() : d.start([i]); }} /></span>;
  const move = (e) => { if (e.pointerType !== 'mouse' || calm() || !box.current) return; const r = box.current.getBoundingClientRect(); box.current.style.setProperty('--px', (e.clientX / r.width - 0.5).toFixed(3)); box.current.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); };
  return <section className="hero" ref={box} onPointerMove={move}>
    <h1 className="shout" ref={h1}><span className="sr">Your turn to speak</span>
      <span className="l1" aria-hidden="true"><b><L t="Y" />{O(takes[0].side)}<L t="UR" /></b><b><L t="TURN" /></b></span>
      <span className="l2" aria-hidden="true"><b><L t="T" />{O(takes[1].side)}</b><b><L t="SPEAK" /></b></span></h1>
    <div className="talkback" aria-hidden="true">{msgs.map((m) => <p key={m.k} className={m.side}>{m.text}</p>)}</div>
    <div className="hero-foot"><p>Hear a 30-second take. Record the other side. Send it to a friend who’ll disagree.</p>
      <p className="start"><button className="btn go big" data-magnet onClick={onRecord}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.500v3" /></svg>Take your turn</button>
        <button className="btn clear big" onClick={d.toggle}>{t ? 'Stop' : 'Hear them argue'}</button></p></div>
  </section>;
}
