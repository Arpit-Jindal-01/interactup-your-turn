import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { EVENTS, PROGRAMMES } from '../data/content.js';
import { store, isOpen, ist } from '../lib/store.js';
import { Out, useTitle } from '../ui/Chrome.jsx';
import { byDate } from './Home.jsx';

const day = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export function closing(e) {
  if (!e.closes) return 'Date on listing';
  const n = Math.round((Date.parse(e.closes) - Date.parse(ist())) / 864e5);
  return n < 0 ? 'Closed' : n === 0 ? 'Closes tonight' : n === 1 ? 'Closes tomorrow' : n < 15 ? `${n} days left` : `Until ${day(e.closes)}`;
}
/** A fuse that gets shorter over the last 30 days. */
function Fuse({ e }) {
  const n = Math.round((Date.parse(e.closes) - Date.parse(ist())) / 864e5) + 1;
  return <span className={`fuse ${n < 4 ? 'hot' : ''}`} aria-hidden="true"><s style={{ width: `${Math.max(4, Math.min(100, (n / 30) * 100))}%` }} /></span>;
}
export function EventRow({ e }) {
  return <article className="row"><p className="when">{closing(e)}{e.closes && <Fuse e={e} />}</p><div><h3>{e.title}</h3><p>{e.desc}</p><p className="small">{[e.kind, e.who].filter(Boolean).join(', ')}</p></div>
    <Out className="btn line" href={e.link} aria-label={`View and apply: ${e.title}`}>View and apply</Out></article>;
}
const GROUPS = [['Speak', 'Find your voice'], ['Work', 'Get experience'], ['Build', 'Start something'], ['Belong', 'Meet people']];
export default function Opportunities() {
  useTitle('Opportunities');
  const { hash } = useLocation();
  const [events, setEvents] = useState(EVENTS);
  const [free, setFree] = useState(false);
  useEffect(() => { store.listEvents().then(setEvents); }, []);
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  const open = events.filter((e) => isOpen(e)).sort(byDate);
  return <main className="page"><h1>What you can join</h1>
    <h2>Open for applications</h2>
    <div className="rows">{open.length ? open.map((e) => <EventRow key={e.id} e={e} />) : <p>Nothing is open today. The programmes below run all year.</p>}</div>
    <div className="split"><h2>Running all year</h2><label className="check"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} /><span>Show free programmes only</span></label></div>
    <div className="groups">{GROUPS.map(([g, title]) => <section key={g} id={g.toLowerCase()}><h3>{title}</h3><ul>{PROGRAMMES.filter((p) => p.group === g && (!free || p.cost === 'Free')).map((p) =>
      <li key={p.name}><Out href={p.link}><b>{p.name}</b></Out><span className={p.cost === 'Free' ? 'cost' : 'cost paid'}>{p.cost}</span><p>{p.desc}</p></li>)}</ul></section>)}</div>
  </main>;
}
