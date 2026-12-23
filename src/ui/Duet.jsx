import { useEffect, useRef, useState } from 'react';
import { play, stopAll } from '../lib/voice.js';
import { audioFor } from '../lib/store.js';
import Mouth from './Mouth.jsx';
import { SIDE, wordsSaid } from './Take.jsx';

/** Plays takes in order, one mouth at a time. start([0]) plays just the first. */
export function useDuet(takes, onTake) {
  const [now, setNow] = useState(-1);
  const [at, setAt] = useState(0);
  const run = useRef(0), on = useRef(false);
  const mark = (i) => { on.current = i >= 0; setNow(i); setAt(0); onTake?.(i < 0 ? null : takes[i].id); };
  useEffect(() => () => { run.current = -1; if (on.current) stopAll(); }, []);
  const stop = () => { run.current++; stopAll(); mark(-1); };
  async function start(order = takes.map((_, i) => i)) {
    stopAll();
    const me = ++run.current;
    for (const i of order) {
      const t = takes[i];
      if (run.current !== me) return;
      mark(i);
      if (t.peaks) {
        const url = await audioFor(t).catch(() => null);
        if (run.current !== me) return;
        if (url && !(await new Promise((done) => play(url, t.side, { onEnd: done, onTime: setAt })))) { if (run.current === me) mark(-1); return; }
      } else { // a typed take: leave time to read it
        const ms = Math.min(9000, 1500 + (t.text?.length || 0) * 45), t0 = performance.now();
        while (performance.now() - t0 < ms && run.current === me) { setAt((performance.now() - t0) / ms); await new Promise((ok) => setTimeout(ok, 120)); }
      }
      await new Promise((ok) => setTimeout(ok, 350));
    }
    if (run.current === me) mark(-1);
  }
  return { now, at, take: takes[now], start, stop, toggle: () => (now >= 0 ? stop() : start()) };
}

/** A whole conversation. The words light up as they are spoken. */
export default function Duet({ takes, title, onTake, plain }) {
  const d = useDuet(takes, onTake), t = d.take;
  const words = t?.text?.split(' ') || [], said = t ? wordsSaid(t, d.at) : 0;
  const button = <button className={`btn ${plain ? '' : 'big'}`} onClick={d.toggle}>{t ? 'Stop' : 'Play the conversation'}</button>;
  if (plain) return <div className={`duet plain ${t ? 'on ' + t.side : ''}`}><Mouth side="for" />{button}<Mouth side="against" /></div>;
  return <div className={`duet ${t ? 'on ' + t.side : ''}`}>
    <Mouth side="for" /><Mouth side="against" />
    <div className="script">{t && <small>{SIDE[t.side]}: {t.name}</small>}{t
      ? <p key={d.now} className={words.length > 34 ? 'long' : ''}>{words.length ? words.map((w, i) => <span key={i} className={i < said ? 'said' : ''}>{w} </span>) : `${SIDE[t.side]}, ${t.name}`}</p>
      : <h3>{title}</h3>}</div>
    {button}</div>;
}
