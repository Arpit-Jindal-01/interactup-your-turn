import { useEffect, useState } from 'react';
import { ist } from '../lib/store.js';
import { Out } from './Chrome.jsx';

const day = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const daysLeft = (e) => Math.round((Date.parse(e.closes) - Date.parse(ist())) / 864e5);
export const byDate = (a, b) => (a.closes || '9').localeCompare(b.closes || '9');
export function closing(e) {
  if (!e.closes) return 'Date on listing';
  const n = daysLeft(e);
  return n < 0 ? 'Closed' : n === 0 ? 'Closes tonight' : n === 1 ? 'Closes tomorrow' : n < 15 ? `${n} days left` : `Until ${day(e.closes)}`;
}
/** A fuse that gets shorter over the last 30 days. */
function Fuse({ e }) {
  const n = daysLeft(e) + 1;
  return <span className={`fuse ${n < 4 ? 'hot' : ''}`} aria-hidden="true"><s style={{ width: `${Math.max(4, Math.min(100, (n / 30) * 100))}%` }} /></span>;
}
export function EventRow({ e, preview }) {
  const Go = preview ? 'span' : Out;
  return <article className="row"><p className="when">{closing(e)}{e.closes && <Fuse e={e} />}</p>
    <div><h3>{e.title || 'Name of the event'}</h3><p>{e.desc || 'What happens, in a sentence or two.'}</p><p className="small">{[e.kind, e.who].filter(Boolean).join(', ')}</p></div>
    <Go className="btn line" {...(!preview && { href: e.link, 'aria-label': `View and apply: ${e.title}` })}>View and apply</Go></article>;
}
/** The one that closes first, with a live clock in its last two days. */
export function NextUp({ e }) {
  const [now, setNow] = useState(Date.now);
  const left = Date.parse(e.closes + 'T23:59:59+05:30') - now;
  const live = left < 1728e5;
  useEffect(() => { if (!live) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [live]);
  const h = Math.max(0, Math.floor(left / 36e5)), m = Math.max(0, Math.floor(left / 6e4) % 60), s = Math.max(0, Math.floor(left / 1e3) % 60), two = (x) => String(x).padStart(2, '0');
  return <article className="next"><p className="clock">{live ? <><span className="sr">{closing(e)}</span><b aria-hidden="true">{two(h)}:{two(m)}:{two(s)}</b><span aria-hidden="true">until this closes</span></> : <><b>{daysLeft(e)}</b><span>days until this closes</span></>}</p>
    <div><h3>{e.title}</h3><p>{e.desc}</p><p className="start"><Out className="btn light" href={e.link}>View and apply</Out><span>{[e.kind, e.who].filter(Boolean).join(', ')}</span></p></div></article>;
}
