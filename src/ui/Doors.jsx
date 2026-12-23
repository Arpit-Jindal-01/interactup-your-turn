import { useState } from 'react';
import { Link } from 'react-router';
import Mouth from './Mouth.jsx';
const DOORS = [
  ['/opportunities', 'I’m a student', 'Speak, compete, and join projects and circles.', (on) => <Mouth still zipped={!on} grin={1} side="for" />],
  ['/colleges', 'I’m from a college', 'Start a chapter, or put a debate on your notice board today.', () => <span className="d-poster"><b>Agree?</b><s /><s /></span>],
  ['/brands', 'I represent a brand', 'Work with student teams in 45+ cities.', () => <span className="d-ask"><b>?</b><b>!</b></span>],
  ['/opportunities#build', 'I’m building something', 'Find co-founders and practise your pitch.', () => <span className="d-pair"><s /><s /></span>],
];
/** Four ways in. The one you point at opens up. */
export default function Doors() {
  const [on, setOn] = useState(-1);
  return <section className="doors" aria-label="Find your part of InteractUp">{DOORS.map(([to, a, b, art], i) => <Link key={a} to={to} className={on === i ? 'on' : ''} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(-1)} onFocus={() => setOn(i)} onBlur={() => setOn(-1)}>
    <span className="door-art" aria-hidden="true">{art(on === i)}</span><b>{a}</b><span>{b}</span></Link>)}</section>;
}
