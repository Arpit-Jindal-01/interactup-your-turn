import { useState } from 'react';
import { TOPICS, COLLEGE_BENEFITS } from '../data/content.js';
import PosterSheet from '../ui/PosterSheet.jsx';
import Enquiry from '../ui/Enquiry.jsx';
import { useTitle } from '../ui/Chrome.jsx';
export default function Colleges() {
  useTitle('For colleges');
  const [college, setCollege] = useState('');
  const [id, setId] = useState(TOPICS[0].id);
  const topic = TOPICS.find((t) => t.id === id);
  return <main className="page"><h1>Start a debate on your notice board</h1>
    <p className="lead">Print a poster. Students scan it, hear one side and record the other. You don’t need an auditorium, a sound system or a free slot in the timetable.</p>
    <section className="maker"><div><h2>Make your poster</h2>
      <label>College name<input value={college} maxLength={60} onChange={(e) => setCollege(e.target.value)} placeholder="Shown on the poster" /></label>
      <label>Topic<select value={id} onChange={(e) => setId(e.target.value)}>{TOPICS.map((t) => <option key={t.id} value={t.id}>{t.en}</option>)}</select></label>
      <a className="btn" href={`/poster?t=${id}&c=${encodeURIComponent(college.trim())}`}>Open the A4 poster</a>
      <p className="small">Takes recorded from your poster carry your college’s name.</p></div>
      <div className="frame" onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -9 + 'deg'); e.currentTarget.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 12 + 'deg'); }}
        onPointerLeave={(e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); }}>
        <div className="pinned" key={id}><PosterSheet topic={topic} college={college.trim()} /></div></div></section>
    <h2>What a campus chapter adds</h2>
    <dl className="facts">{COLLEGE_BENEFITS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    <Enquiry kind="college" orgLabel="College" ask="Talk to us about a chapter" /></main>;
}
