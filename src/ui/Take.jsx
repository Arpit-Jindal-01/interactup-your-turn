import { useEffect, useRef, useState } from 'react';
import { play } from '../lib/voice.js';
import { store, audioFor } from '../lib/store.js';
import Mouth from './Mouth.jsx';
import { ask, toast } from './Toast.jsx';

export const SIDE = { for: 'For', against: 'Against' };
export const clock = (s) => `0:${String(Math.max(0, Math.round(s))).padStart(2, '0')}`;

/** How many words of a take have been said at this point (0 to 1) of its audio. */
export function wordsSaid(take, at) {
  const n = take.text?.split(' ').length || 0;
  return take.marks?.length === n ? (at > 0 ? take.marks.filter((m) => m <= at + 0.004).length : 0) : Math.ceil(at * n * 1.04);
}
export function Wave({ peaks, at = 0 }) {
  return <span className="wave" aria-hidden="true">{peaks.map((p, i) => <s key={i} className={i / peaks.length < at ? 'on' : ''} style={{ height: `${p * 100}%` }} />)}</span>;
}
export function PlayButton({ playing, busy, onClick, label }) {
  return <button className="play" onClick={onClick} disabled={busy} aria-label={label}>
    <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}</svg></button>;
}

export default function Take({ take, mine, onRemove, big, speaking, children }) {
  const [at, setAt] = useState(0);
  const [state, setState] = useState('idle');
  const [read, setRead] = useState(false);
  const ctl = useRef(null);
  useEffect(() => () => ctl.current?.stop(), []);
  const voiced = !!take.peaks?.length;

  async function toggle() {
    if (state === 'playing') return ctl.current?.stop();
    setState('loading');
    try {
      const url = await audioFor(take);
      if (!url) return setState('gone');
      setState('playing');
      ctl.current = play(url, take.side, { onTime: setAt, onEnd: () => { setState('idle'); setAt(0); } });
    } catch { setState('error'); }
  }
  return <article className={`take ${take.side} ${big ? 'big' : ''} ${speaking || state === 'playing' ? 'speaking' : ''}`}>
    {big && <Mouth side={take.side} />}
    <header><strong>{SIDE[take.side]}</strong><span>{take.name}{take.sample && take.peaks && ', AI voice by elevenlabs.io'}{take.from && `, ${take.from}`}</span></header>
    {voiced && state !== 'gone' && <div className="player">
      <PlayButton playing={state === 'playing'} busy={state === 'loading'} onClick={toggle} label={`${state === 'playing' ? 'Stop' : 'Play'} ${take.name}, ${SIDE[take.side].toLowerCase()}, ${take.secs} seconds`} />
      <Wave peaks={take.peaks} at={at} /><time>{clock(state === 'playing' ? take.secs * (1 - at) : take.secs)}</time>
    </div>}
    {state === 'gone' && <p>The speaker removed this recording.</p>}
    {state === 'error' && <p role="alert">This recording didn’t load. Check your connection and press play again.</p>}
    {take.text && (voiced
      ? <>{read && <p className="words">{take.text}</p>}<button className="textlink" aria-expanded={read} onClick={() => setRead(!read)}>{read ? 'Hide the words' : 'Read it instead'}</button></>
      : <p className="typed">{take.text}</p>)}
    {mine && voiced && state !== 'gone' && <button className="textlink" onClick={async () => { if (!(await ask({ title: 'Delete your recording?', body: 'The audio is erased for everyone with the link. This can’t be undone.', action: 'Delete recording' }))) return; ctl.current?.stop(); try { await store.removeTake(take); setState('gone'); toast('Recording deleted'); onRemove?.(); } catch { toast('That recording wasn’t deleted. Check your connection and try again.', 'bad'); } }}>Delete my recording</button>}
    {children}
  </article>;
}
