import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { LINKS } from '../data/content.js';
import { demo, setDemo } from '../lib/store.js';

export function useTitle(t) { useEffect(() => { document.title = t ? `${t} | InteractUp` : 'InteractUp: your turn to speak'; }, [t]); }
export const Out = ({ href, children, ...p }) => <a href={href} target="_blank" rel="noopener noreferrer" {...p}>{children}</a>;

export function DemoBar() {
  if (!demo) return null;
  return <div className="demo" role="status"><p>Demo mode. Your changes stay in this browser and nobody else sees them.</p>
    <span><Link to="/team">Dashboard</Link> <Link to="/">Website</Link> <button onClick={() => setDemo(false)}>Leave demo</button></span></div>;
}
const NAV = [['/turn', 'Topics'], ['/opportunities', 'Opportunities'], ['/colleges', 'Colleges'], ['/brands', 'Brands'], ['/about', 'About']];
export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return <header className="top">
    <Link className="mark" to="/"><img src="/favicon.svg" alt="" width="30" height="30" />InteractUp</Link>
    <button className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
      {NAV.map(([to, t]) => <NavLink key={to} to={to}>{t}</NavLink>)}
      <Out className="btn" href={LINKS.whatsapp}>Join on WhatsApp</Out>
    </nav>
  </header>;
}
export function Footer() {
  return <footer className="foot"><div>
    <p className="foot-line">You don’t have to be great to start.</p>
    <nav aria-label="Footer">
      <Out href={LINKS.whatsapp}>WhatsApp community</Out><Out href={LINKS.linkedin}>LinkedIn</Out><Out href={LINKS.instagram}>Instagram</Out>
      <Out href={LINKS.partner}>Partnerships</Out><Link to="/privacy">Your recordings and privacy</Link><Link to="/team">Team dashboard</Link>
    </nav>
    <p className="small">A concept built for the InteractUp Nexus National Hackathon. Community figures come from interactup.in.</p>
  </div></footer>;
}
