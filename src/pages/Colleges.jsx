import { useState } from 'react';
import { TOPICS, COLLEGE_BENEFITS } from '../data/content.js';
import PosterSheet from '../ui/PosterSheet.jsx';
import Enquiry from '../ui/Enquiry.jsx';
import Ledger from '../ui/Ledger.jsx';
import Field from '../ui/Field.jsx';
import PageHero from '../ui/PageHero.jsx';
import { useTitle } from '../ui/Chrome.jsx';
const tilt = (e) => { if (e.pointerType !== 'mouse') return; const el = e.currentTarget, r = el.getBoundingClientRect(); el.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -9 + 'deg'); el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 12 + 'deg'); };
const flat = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };
export default function Colleges() {
  useTitle('For colleges');
  const [college, setCollege] = useState('');
  const [id, setId] = useState(TOPICS[0].id);
  const topic = TOPICS.find((t) => t.id === id);
  const rest = TOPICS.filter((t) => t.id !== id);
  return <main className="page"><PageHero className="maker" title="Start a debate on your notice board" lead="Print a poster. Students scan it, hear one side and record the other. You don’t need an auditorium, a sound system or a free slot in the timetable."
      art={<div className="frame" onPointerMove={tilt} onPointerLeave={flat}><i style={{ background: 'var(--against)' }} aria-hidden="true">{rest[0].en}</i><i style={{ background: 'var(--for)' }} aria-hidden="true">{rest[1].en}</i><div className="pinned" key={id}><PosterSheet topic={topic} college={college.trim()} /></div></div>}>
    <section className="stack"><h2>Make your poster</h2>
      <Field label="College name" value={college} maxLength={60} onChange={setCollege} hint="Recordings made from your poster carry this name. " />
      <fieldset><legend>Topic</legend><div className="chips">{TOPICS.map((t) => <button type="button" key={t.id} aria-pressed={t.id === id} onClick={() => setId(t.id)}>{t.en}</button>)}</div></fieldset>
      <p><a className="btn big" data-magnet="" href={`/poster?t=${id}&c=${encodeURIComponent(college.trim())}`}>Open the A4 poster</a></p></section></PageHero>
    <section className="aside"><h2>What a campus chapter adds</h2><Ledger rows={COLLEGE_BENEFITS} /></section>
    <Enquiry kind="college" orgLabel="College" ask="Talk to us about a chapter" /></main>;
}
