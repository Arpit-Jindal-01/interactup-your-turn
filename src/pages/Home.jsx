import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Stage from '../ui/Stage.jsx';
import { EventRow } from './Opportunities.jsx';
import { store, dailyTopic, isOpen } from '../lib/store.js';
import { EVENTS, LINKS } from '../data/content.js';
import { FULL_SAMPLE } from '../data/samples.js';
import { Out, useTitle } from '../ui/Chrome.jsx';
import { Wave } from '../ui/Take.jsx';

export default function Home() {
  useTitle();
  const [topic, setTopic] = useState(dailyTopic);
  const [events, setEvents] = useState(EVENTS);
  const [chains, setChains] = useState([FULL_SAMPLE]);
  useEffect(() => {
    store.today().then(setTopic);
    store.listEvents().then(setEvents);
    store.listApproved().then((t) => { const full = t.filter((x) => x.takes.length > 1); if (full.length) setChains(full.slice(0, 3)); }).catch(() => {});
  }, []);
  const open = events.filter((e) => isOpen(e)).sort(byDate).slice(0, 3);
  return <main>
    <Stage key={topic.en} topic={topic} intro><p className="lead">Today’s topic. Listen for 30 seconds, record the other side, then send the link to a friend who’ll disagree. <Link to="/turn">Pick another topic</Link></p></Stage>

    <section className="block"><h2>Hear one go back and forth</h2>
      <ul className="chains">{chains.map((c) => <li key={c.id}><Link to={`/t/${c.id}`}><b>{c.topic.en}</b>
        <span className="mini">{c.takes.slice(0, 4).map((t) => <span key={t.id} className={t.side}>{t.peaks ? <Wave peaks={t.peaks} at={1} /> : t.text?.slice(0, 40)}</span>)}</span>
        <span className="small">{c.sample ? 'Sample conversation, computer-read' : `${c.takes.map((t) => t.name).join(' and ')}`}</span></Link></li>)}</ul>
    </section>

    <section className="block"><h2>Take the next step while it’s open</h2>
      <div className="rows">{open.map((e) => <EventRow key={e.id} e={e} />)}</div>
      <p><Link to="/opportunities">See everything you can join</Link></p></section>

    <section className="doors" aria-label="Find your part of InteractUp">
      <Link to="/opportunities"><b>I’m a student</b><span>Speak, compete, and join projects and circles.</span></Link>
      <Link to="/colleges"><b>I’m from a college</b><span>Start a chapter, or put a debate on your notice board today.</span></Link>
      <Link to="/brands"><b>I represent a brand</b><span>Work with student teams in 45+ cities.</span></Link>
      <Link to="/opportunities#build"><b>I’m building something</b><span>Find co-founders and practise your pitch.</span></Link>
    </section>

    <section className="block join"><h2>Speak up here first. Then do it in a room.</h2>
      <p>InteractUp is a national youth NGO with 6,000+ members and 45+ campus chapters. Members meet every week to debate, practise and help each other improve.</p>
      <p className="start"><Out className="btn" href={LINKS.whatsapp}>Join on WhatsApp</Out><Link to="/about">Meet the committee</Link></p></section>
  </main>;
}
export const byDate = (a, b) => (a.closes || '9').localeCompare(b.closes || '9');
