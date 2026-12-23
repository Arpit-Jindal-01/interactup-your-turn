import { useState } from 'react';
import { Link } from 'react-router';
import { COMMITTEE, LINKS } from '../data/content.js';
import { Out, useTitle } from '../ui/Chrome.jsx';
import PageHero from '../ui/PageHero.jsx';
import Mouth from '../ui/Mouth.jsx';
function Face({ p }) {
  const [bad, setBad] = useState(!p.img);
  return <li>{bad ? <span className="face" aria-hidden="true">{p.name[0]}</span> : <img className="face" src={LINKS.assets + p.img} alt="" loading="lazy" onError={() => setBad(true)} />}<b>{p.name}</b><span>{p.role}</span></li>;
}
/** Point at it and it finds its voice. */
function Nerves() {
  const [on, setOn] = useState(false);
  return <div className="nerves" onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)}><Mouth side="against" zipped={!on} act={on} cursor={on ? 'There it is' : 'Zipped until you speak'} onTap={() => setOn(!on)} /></div>;
}
const FAQ = [
  ['Does it cost anything?', <>The community, debates and speaking practice are free. LinkedIn branding is paid. Every programme shows its cost on the <Link to="/opportunities">opportunities page</Link>.</>],
  ['I freeze when I speak. Is this for me?', <>Yes. <Link to="/">Record one take</Link> that only a friend can open. When you’re ready, join a fluency batch of four people.</>],
  ['Can I join if I’ve finished college?', 'Yes. InteractUp Professionals runs city meetups, and anyone can take a turn on a topic.'],
];
export default function About() {
  useTitle('About');
  return <main className="page"><PageHero title="Nervous speakers welcome" lead="InteractUp is a registered national NGO that helps young people speak, lead and work together. It began with a simple belief: you don’t have to be great to start, but you have to start to be great." art={<Nerves />} />
    <dl className="numbers"><div><dt>members</dt><dd>6,000+</dd></div><div><dt>campus chapters</dt><dd>45+</dd></div><div><dt>speaking and debate showcases</dt><dd>120+</dd></div></dl>
    <section className="stack"><h2>National Core Committee, 2026 to 2027</h2><ul className="people">{COMMITTEE.map((p) => <Face key={p.name} p={p} />)}</ul></section>
    <section className="aside"><h2>Questions people ask</h2><div className="faq">{FAQ.map(([q, a]) => <details key={q} name="faq"><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>)}</div></section>
    <p className="start"><Out className="btn big" data-magnet="" href={LINKS.whatsapp}>Join on WhatsApp</Out><Out className="textlink" href={LINKS.linkedin}>Follow on LinkedIn</Out></p></main>;
}
