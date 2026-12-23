import { useState } from 'react';
import { COMMITTEE, LINKS } from '../data/content.js';
import { Out, useTitle } from '../ui/Chrome.jsx';
function Face({ p }) {
  const [bad, setBad] = useState(!p.img);
  return <li>{bad ? <span className="face" aria-hidden="true">{p.name[0]}</span> : <img className="face" src={LINKS.assets + p.img} alt="" loading="lazy" onError={() => setBad(true)} />}<b>{p.name}</b><span>{p.role}</span></li>;
}
export default function About() {
  useTitle('About');
  return <main className="page"><h1>Nervous speakers welcome</h1>
    <p className="lead">InteractUp is a registered national NGO that helps young people speak, lead and work together. It began with a simple belief: you don’t have to be great to start, but you have to start to be great.</p>
    <p className="numbers"><span><b>6,000+</b> members</span><span><b>45+</b> campus chapters</span><span><b>120+</b> speaking and debate showcases</span></p>
    <h2>National Core Committee, 2026 to 2027</h2>
    <ul className="people">{COMMITTEE.map((p) => <Face key={p.name} p={p} />)}</ul>
    <h2>Questions people ask</h2>
    <details><summary>Does it cost anything?</summary><p>The community, debates and speaking practice are free. LinkedIn branding is paid. Every programme shows its cost on the opportunities page.</p></details>
    <details><summary>I freeze when I speak. Is this for me?</summary><p>Yes. Start by recording one take that only a friend can open. When you’re ready, join a fluency batch of four people.</p></details>
    <details><summary>Can I join if I’ve finished college?</summary><p>Yes. InteractUp Professionals runs city meetups, and anyone can take a turn on a topic.</p></details>
    <p className="start"><Out className="btn" href={LINKS.whatsapp}>Join on WhatsApp</Out><Out href={LINKS.linkedin}>Follow on LinkedIn</Out></p></main>;
}
