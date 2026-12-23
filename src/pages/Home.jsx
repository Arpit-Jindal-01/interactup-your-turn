import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Stage from '../ui/Stage.jsx';
import Steps from '../ui/Steps.jsx';
import Duet from '../ui/Duet.jsx';
import { EventRow, NextUp, byDate } from '../ui/Events.jsx';
import { store, dailyTopic, isOpen } from '../lib/store.js';
import { hey } from '../lib/sfx.js';
import { COMMITTEE, EVENTS, LINKS, TOPICS } from '../data/content.js';
import { FULL_SAMPLE } from '../data/samples.js';
import { Out, useTitle } from '../ui/Chrome.jsx';
import { Wave } from '../ui/Take.jsx';

export default function Home() {
  useTitle();
  const [today, setToday] = useState(dailyTopic);
  const [picked, setPicked] = useState(null);
  const [events, setEvents] = useState(EVENTS);
  const [chains, setChains] = useState([FULL_SAMPLE]);
  const topic = picked || today;
  const shuffle = () => { hey(); const rest = TOPICS.filter((t) => t.id !== topic.id); setPicked(rest[Math.floor(Math.random() * rest.length)]); };
  useEffect(() => {
    store.today().then(setToday);
    store.listEvents().then(setEvents);
    store.listApproved().then((t) => { const full = t.filter((x) => x.takes.length > 1); if (full.length) setChains(full.slice(0, 3)); }).catch(() => {});
  }, []);
  const open = events.filter((e) => isOpen(e)).sort(byDate);
  const next = open.find((e) => e.closes);
  return <main>
    <Stage key={topic.en} topic={topic} intro>
      <div className="under"><p className="lead">{picked ? 'Another one.' : 'Today’s topic.'} Listen for 30 seconds, record the other side<span className="wide">, then send the link to a friend who’ll disagree</span>.</p>
        <p className="start"><button className="btn line shuffle" onClick={shuffle}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.500c5 0 6 10 11 10H21m-3-3 3 3-3 3M3 17h3.500c1.600 0 2.800-1 3.800-2.400M13.500 9.200C14.600 8 15.800 7 17.500 7H21m-3-3 3 3-3 3" /></svg><span>Shuffle<span className="wide"> the topic</span></span></button><Link to="/turn" className="textlink">See all seven</Link></p></div></Stage>

    <Steps />

    <section className="band"><h2>Hear one go back and forth</h2>
      <Duet key={chains[0].id} takes={chains[0].takes} title={chains[0].topic.en} />
      <p>{chains[0].sample ? 'This sample uses computer-read voices. ' : ''}<Link to={`/t/${chains[0].id}`}>Open the conversation and vote</Link></p>
      {chains.length > 1 && <ul className="chains">{chains.slice(1).map((c) => <li key={c.id}><Link to={`/t/${c.id}`}><b>{c.topic.en}</b>
        <span className="mini">{c.takes.slice(0, 4).map((t) => <span key={t.id} className={t.side}>{t.peaks ? <Wave peaks={t.peaks} at={1} /> : t.text?.slice(0, 40)}</span>)}</span>
        <span className="small">{[...new Set(c.takes.map((t) => t.name))].join(' and ')}</span></Link></li>)}</ul>}
    </section>

    <section className="block"><div className="split"><h2>Take the next step while it’s open</h2><Link to="/opportunities" className="textlink">See everything you can join</Link></div>
      {next && <NextUp e={next} />}
      <div className="rows">{open.filter((e) => e !== next).slice(0, 2).map((e) => <EventRow key={e.id} e={e} />)}</div></section>

    <section className="doors" aria-label="Find your part of InteractUp">
      <Link to="/opportunities"><b>I’m a student</b><span>Speak, compete, and join projects and circles.</span></Link>
      <Link to="/colleges"><b>I’m from a college</b><span>Start a chapter, or put a debate on your notice board today.</span></Link>
      <Link to="/brands"><b>I represent a brand</b><span>Work with student teams in 45+ cities.</span></Link>
      <Link to="/opportunities#build"><b>I’m building something</b><span>Find co-founders and practise your pitch.</span></Link>
    </section>

    <section className="join"><div><h2>Speak up here first. Then do it in a room.</h2>
      <p>InteractUp is a national youth NGO with 6,000+ members and 45+ campus chapters. Members meet every week to debate, practise and help each other improve.</p>
      <p className="start"><Out className="btn" href={LINKS.whatsapp}>Join on WhatsApp</Out><Link to="/about" className="textlink">Meet the committee</Link></p></div>
      <ul className="faces" aria-hidden="true">{COMMITTEE.filter((p) => p.img).slice(0, 8).map((p) => <li key={p.name}><img src={LINKS.assets + p.img} alt="" loading="lazy" onError={(e) => { e.currentTarget.remove(); }} /></li>)}</ul></section>
  </main>;
}
