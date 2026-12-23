import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { LINKS } from '../data/content.js';
import { demo, setDemo } from '../lib/store.js';
import { soundOn, setSound, note } from '../lib/sfx.js';
import { LiveLine } from './Headline.jsx';

export function useTitle(t) { useEffect(() => { document.title = t ? `${t} | InteractUp` : 'InteractUp: your turn to speak'; }, [t]); }
export const Out = ({ href, children, ...p }) => <a href={href} target="_blank" rel="noopener noreferrer" {...p}>{children}</a>;

export function DemoBar() {
  if (!demo) return null;
  return <div className="demo" role="status"><p>Demo mode. Your changes stay in this browser and nobody else sees them.</p>
    <span><Link to="/team">Dashboard</Link> <Link to="/">Website</Link> <button onClick={() => setDemo(false)}>Leave demo</button></span></div>;
}
function Sound() {
  const [on, set] = useState(soundOn);
  return <button className="sound" aria-pressed={on} aria-label="Sound effects" title={on ? 'Turn sound effects off' : 'Turn sound effects on'} onClick={() => { setSound(!on); set(!on); if (!on) note(7); }}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.500v5h4l5 4.500V5L7 9.500z" fill="currentColor" />{on ? <path d="M15.500 8.500a5 5 0 0 1 0 7M18 5.500a9 9 0 0 1 0 13" /> : <path d="m16 9.500 5 5m0-5-5 5" />}</svg></button>;
}
const NAV = [['/turn', 'Topics'], ['/opportunities', 'Opportunities'], ['/colleges', 'Colleges'], ['/brands', 'Brands'], ['/about', 'About']];
export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return <header className="top">
    <Link className="mark" to="/"><span className="logo" aria-hidden="true"><s /><s /><s /><s /></span>InteractUp</Link>
    <Sound />
    <button className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
      {NAV.map(([to, t]) => <NavLink key={to} to={to}>{t}</NavLink>)}
      <Out className="btn" href={LINKS.whatsapp}>Join on WhatsApp</Out>
    </nav>
  </header>;
}
export function Footer() {
  return <footer className="foot"><div>
    <LiveLine className="foot-line" text="You don’t have to be great to start." />
    <nav aria-label="Footer">
      <Out href={LINKS.whatsapp}>WhatsApp community</Out><Out href={LINKS.linkedin}>LinkedIn</Out><Out href={LINKS.instagram}>Instagram</Out>
      <Out href={LINKS.partner}>Partnerships</Out><Link to="/privacy">Your recordings and privacy</Link><Link to="/team">Team dashboard</Link>
    </nav>
    <p className="small">A concept built for the InteractUp Nexus National Hackathon. Community figures come from interactup.in.</p>
  </div></footer>;
}
