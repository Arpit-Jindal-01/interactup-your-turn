import { useEffect, useRef, useState } from 'react';
import { play, stopAll } from '../lib/voice.js';
import { audioFor } from '../lib/store.js';
import Mouth from './Mouth.jsx';
import { SIDE } from './Take.jsx';

/** Plays a whole conversation in order: two mouths, taking turns. */
export default function Duet({ takes, title, onTake, plain }) {
  const [now, setNow] = useState(-1);
  const [at, setAt] = useState(0);
  const run = useRef(0);
  const mark = (i) => { setNow(i); setAt(0); onTake?.(i < 0 ? null : takes[i].id); };
  useEffect(() => () => { if (run.current > 0) { run.current = -1; stopAll(); } }, []);
  async function start() {
    if (now >= 0) { run.current++; stopAll(); return mark(-1); }
    const me = ++run.current;
    for (let i = 0; i < takes.length; i++) {
      const t = takes[i];
      if (run.current !== me) return;
      mark(i);
      if (t.peaks) {
        const url = await audioFor(t).catch(() => null);
        if (run.current !== me) return;
        if (url && !(await new Promise((done) => play(url, t.side, { onEnd: done, onTime: setAt })))) { if (run.current === me) mark(-1); return; }
      } else { // a typed take: leave time to read it
        const ms = Math.min(9000, 1500 + (t.text?.length || 0) * 45);
        await new Promise((ok) => setTimeout(ok, ms));
      }
      await new Promise((ok) => setTimeout(ok, 350));
    }
    if (run.current === me) mark(-1);
  }
  const t = takes[now];
  const words = t?.text?.split(/(?<=[.?!])\s+/) || [];
  const line = words[Math.min(words.length - 1, Math.floor(at * words.length))];
  return <div className={`duet ${plain ? 'plain' : ''} ${t ? 'on ' + t.side : ''}`}>
    <Mouth side="for" />
    <div className="duet-mid">{title && <h3>{title}</h3>}
      <button className="btn" onClick={start}>{t ? 'Stop' : 'Play the conversation'}</button>
      {(!plain || t) && <p className="caption" key={now + (line || '')}>{t ? line || `${SIDE[t.side]}, ${t.name}` : 'Two sides, 30 seconds each.'}</p>}</div>
    <Mouth side="against" />
  </div>;
}
