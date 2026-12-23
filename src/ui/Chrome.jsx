import { useEffect, useRef, useState, ViewTransition } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate, useNavigation } from 'react-router';
import { LINKS } from '../data/content.js';
import { demo, setDemo } from '../lib/store.js';
import { soundOn, setSound, note, hey, calm } from '../lib/sfx.js';
import { stopAll } from '../lib/voice.js';
import { startFeel } from '../lib/feel.js';
import Mouth from './Mouth.jsx';
import { LiveLine } from './Headline.jsx';
import { Feedback } from './Toast.jsx';

export function useTitle(t) { useEffect(() => { document.title = t ? `${t} | InteractUp` : 'InteractUp: your turn to speak'; }, [t]); }
export const Out = ({ href, children, ...p }) => <a href={href} target="_blank" rel="noopener noreferrer" {...p}>{children}</a>;

/** Bring the nearest empty side into view and point at the microphone. */
export function showMic() {
  const mic = document.querySelector('.recorder .mic');
  if (!mic) return false;
  mic.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  mic.focus({ preventScroll: true });
  mic.classList.remove('nudge'); void mic.offsetWidth; mic.classList.add('nudge');
  return true;
}
function DemoBar() {
  if (!demo) return null;
  return <div className="demo" role="status"><p>Demo mode. Changes stay in this browser.</p>
    <span><Link to="/team">Dashboard</Link><Link to="/">Website</Link><button onClick={() => setDemo(false)}>Leave demo</button></span></div>;
}
function Sound() {
  const [on, set] = useState(soundOn);
  return <button className="sound" aria-pressed={on} aria-label="Sound effects" data-cursor={on ? 'Sounds on' : 'Sounds off'} onClick={() => { setSound(!on); set(!on); if (!on) note(7); }}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5v5h4l5 4.5V5L7 9.5z" fill="currentColor" />{on ? <path d="M15.5 8.500a5 5 0 0 1 0 7M18 5.500a9 9 0 0 1 0 13" /> : <path d="m16 9.500 5 5m0-5-5 5" />}</svg></button>;
}
const NAV = [['/turn', 'Topics'], ['/opportunities', 'Opportunities'], ['/colleges', 'Colleges'], ['/brands', 'Brands'], ['/about', 'About']];
const Tab = ({ to, label, name, icon }) => <NavLink to={to}>{({ isActive }) => <>{icon && <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>}{label}{isActive && <ViewTransition name={name} share="nav-line" default="none"><i aria-hidden="true" /></ViewTransition>}</>}</NavLink>;

function Header() {
  const ref = useRef(null);
  useEffect(() => { const f = () => { if (ref.current) ref.current.dataset.stuck = scrollY > (document.querySelector('.hero, .phero')?.offsetHeight || 80) - 80; }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return <header className="top" ref={ref}>
    <Link className="mark" to="/"><span className="logo" aria-hidden="true"><s /><s /><s /><s /></span>InteractUp</Link>
    <nav aria-label="Main">{NAV.map(([to, t]) => <Tab key={to} to={to} label={t} name="nav-line" />)}</nav>
    <Sound /><Out className="btn" data-magnet="" href={LINKS.whatsapp}><span>Join<span className="wide"> on WhatsApp</span></span></Out>
  </header>;
}
/** Phones get a bar at thumb height, with the microphone in the middle. */
function TabBar() {
  const go = useNavigate();
  const { pathname } = useLocation();
  const more = useRef(null);
  useEffect(() => more.current?.close(), [pathname]);
  return <><nav className="tabbar" aria-label="Main">
    <Tab to="/turn" label="Topics" name="tab-line" icon="M4 5h11v8H9l-3 3v-3H4zM17 9h3v8h-2v3l-3-3h-4v-2" />
    <Tab to="/opportunities" label="Join in" name="tab-line" icon="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4" />
    <button className="speak" onClick={() => { hey(); if (!showMic()) go('/', { state: { speak: true } }); }}><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500" /><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500v3" /></svg></span>Speak</button>
    <Tab to="/colleges" label="Colleges" name="tab-line" icon="m3 9 9-5 9 5-9 5zM7 12v5c3 2 7 2 10 0v-5" />
    <button onClick={() => more.current.showModal()} aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>More</button>
  </nav>
  <dialog className="sheet-menu" ref={more} aria-label="More" onClick={(e) => e.target === more.current && more.current.close()}><div>
    <Link to="/brands">Brands</Link><Link to="/about">About</Link><Link to="/privacy">Your recordings and privacy</Link><Link to="/team">Team dashboard</Link>
    <Out href={LINKS.instagram}>Instagram</Out><Out href={LINKS.linkedin}>LinkedIn</Out>
    <button className="btn line" onClick={() => more.current.close()}>Close</button></div></dialog></>;
}
function Footer() {
  return <footer className="foot">
    <div className="foot-mouth"><Mouth side="against" rest={0.55} /></div>
    <LiveLine className="foot-line" text="You don’t have to be great to start." />
    <div className="foot-cols"><nav aria-label="Footer"><Out href={LINKS.whatsapp}>WhatsApp community</Out><Out href={LINKS.linkedin}>LinkedIn</Out><Out href={LINKS.instagram}>Instagram</Out>
      <Out href={LINKS.partner}>Partnerships</Out><Link to="/privacy">Your recordings and privacy</Link><Link to="/team">Team dashboard</Link></nav>
    <p>A concept built for the InteractUp Nexus National Hackathon. Community figures come from interactup.in.</p></div></footer>;
}
// Every page has its own colour. The header wears it until you scroll past.
const FIELD = { '': 'cobalt', turn: 'ink', opportunities: 'lime', colleges: 'lavender', brands: 'coral', about: 'cobalt', privacy: 'lavender', team: 'cream', t: 'cream' };
export default function Shell() {
  const { pathname } = useLocation();
  const { state } = useNavigation();
  const [, page, sub] = pathname.split('/');
  const field = page === 'turn' && sub ? 'cream' : FIELD[page] || 'coral';
  useEffect(startFeel, []);
  const main = useRef(null), first = useRef(true);
  useEffect(() => { stopAll(); if (first.current) { first.current = false; return; } main.current?.focus({ preventScroll: true }); }, [pathname]);
  return <div className="site" data-field={field}>
    <a className="skip" href="#main">Skip to content</a>
    <div className={`progress ${state !== 'idle' ? 'on' : ''}`} aria-hidden="true" />
    <DemoBar /><Header />
    <div id="main" ref={main} tabIndex={-1}><ViewTransition key={pathname} enter="page-in" exit="page-out" default="none"><div><Outlet /></div></ViewTransition></div>
    <Footer /><TabBar /><Feedback /><ScrollRestoration />
  </div>;
}
