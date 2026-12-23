import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { EVENTS, PROGRAMMES } from '../data/content.js';
import { store, isOpen } from '../lib/store.js';
import { Out, useTitle } from '../ui/Chrome.jsx';
import { EventRow, NextUp, byDate } from '../ui/Events.jsx';
import PageHero from '../ui/PageHero.jsx';
import { Check } from '../ui/Field.jsx';
import { Empty } from '../ui/States.jsx';

const GROUPS = [['All', 'Everything'], ['Speak', 'Find your voice'], ['Work', 'Get experience'], ['Build', 'Start something'], ['Belong', 'Meet people']];
export default function Opportunities() {
  useTitle('Opportunities');
  const { hash } = useLocation();
  const [events, setEvents] = useState(EVENTS);
  const [group, setGroup] = useState(() => GROUPS.find(([g]) => '#' + g.toLowerCase() === hash)?.[0] || 'All');
  const [free, setFree] = useState(false);
  useEffect(() => { store.listEvents().then(setEvents); }, []);
  useEffect(() => { const to = GROUPS.find(([g]) => '#' + g.toLowerCase() === hash)?.[0]; if (to) setGroup(to); if (hash) document.getElementById('programmes')?.scrollIntoView(); }, [hash]);
  const open = events.filter((e) => isOpen(e)).sort(byDate);
  const next = open.find((e) => e.closes);
  const fits = (p) => (group === 'All' || p.group === group) && (!free || p.cost === 'Free');
  const list = PROGRAMMES.filter(fits);
  const [look, setLook] = useState(PROGRAMMES[0]);
  const shown = fits(look) ? look : list[0] || PROGRAMMES[0];
  return <main className="page"><PageHero title="What you can join" className="wide-art" art={next && <NextUp e={next} />} />
    <section className="stack" aria-labelledby="open"><h2 id="open">Open for applications</h2>
      <div className="rows">{open.length ? open.filter((e) => e !== next).map((e) => <EventRow key={e.id} e={e} />) : <Empty title="Nothing is open today">The programmes below run all year.</Empty>}</div></section>
    <section className="stack" id="programmes" aria-labelledby="year"><h2 id="year">Running all year</h2>
      <div className="split"><div className="chips" role="group" aria-label="What are you looking for?">{GROUPS.map(([g, t]) => <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>{t}</button>)}</div>
        <Check checked={free} onChange={setFree}>Free only</Check></div>
      <p className="sr" role="status">{list.length} programmes shown</p>
      <div className="wordwall"><ul>{PROGRAMMES.map((p) => <li key={p.name} hidden={!fits(p)} className={shown === p ? 'look' : ''}>
        <Out href={p.link} data-cursor="Join" onPointerEnter={() => setLook(p)} onFocus={() => setLook(p)}>{p.name}</Out><p>{p.desc} <em className={p.cost === 'Free' ? '' : 'paid'}>{p.cost}</em></p></li>)}</ul>
        <div className="peek" aria-hidden="true"><div key={shown.name} className={shown.cost === 'Free' ? 'free' : ''}><b>{shown.name}</b><p>{shown.desc}</p><em>{shown.cost}</em></div></div></div></section>
  </main>;
}
