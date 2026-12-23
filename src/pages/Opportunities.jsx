import { useDeferredValue, useEffect, useState, ViewTransition } from 'react';
import { useLocation } from 'react-router';
import { EVENTS, PROGRAMMES } from '../data/content.js';
import { store, isOpen } from '../lib/store.js';
import { Out, useTitle } from '../ui/Chrome.jsx';
import { EventRow, NextUp, byDate } from '../ui/Events.jsx';
import { Check } from '../ui/Field.jsx';
import { Empty } from '../ui/States.jsx';

const GROUPS = [['All', 'Everything'], ['Speak', 'Find your voice'], ['Work', 'Get experience'], ['Build', 'Start something'], ['Belong', 'Meet people']];
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-');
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
  const g = useDeferredValue(group), f = useDeferredValue(free); // the chip answers at once, the list glides after it
  const list = PROGRAMMES.filter((p) => (g === 'All' || p.group === g) && (!f || p.cost === 'Free'));
  return <main className="page"><h1>What you can join</h1>
    <section className="stack" aria-labelledby="open"><h2 id="open">Open for applications</h2>
      {next && <NextUp e={next} />}
      <div className="rows">{open.length ? open.filter((e) => e !== next).map((e) => <EventRow key={e.id} e={e} />) : <Empty title="Nothing is open today">The programmes below run all year.</Empty>}</div></section>
    <section className="stack" id="programmes" aria-labelledby="year"><h2 id="year">Running all year</h2>
      <div className="split"><div className="chips" role="group" aria-label="What are you looking for?">{GROUPS.map(([g, t]) => <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>{t}</button>)}</div>
        <Check checked={free} onChange={setFree}>Free only</Check></div>
      <p className="sr" role="status">{list.length} programmes shown</p>
      <ul className="programmes">{list.map((p) => <ViewTransition key={p.name} name={'p-' + slug(p.name)} default="shuffle"><li className={p.group === 'Speak' || p.group === 'Build' ? 'for' : 'against'}>
        <Out href={p.link}><b>{p.name}</b><span>{p.desc}</span><em className={p.cost === 'Free' ? '' : 'paid'}>{p.cost}</em></Out></li></ViewTransition>)}</ul></section>
  </main>;
}
