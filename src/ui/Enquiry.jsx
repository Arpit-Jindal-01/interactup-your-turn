import { useState } from 'react';
import { store, isLocal } from '../lib/store.js';
import { LINKS } from '../data/content.js';
import { Out } from './Chrome.jsx';
export default function Enquiry({ kind, orgLabel, ask }) {
  const [state, setState] = useState('idle');
  async function send(e) {
    e.preventDefault(); setState('sending');
    try { await store.sendEnquiry({ kind, ...Object.fromEntries(new FormData(e.target)) }); setState('sent'); } catch (x) { console.error(x); setState('error'); }
  }
  if (state === 'sent') return <div className="enquiry" role="status"><h2>{isLocal ? 'Saved in this preview' : 'Sent to the InteractUp team'}</h2><p>{isLocal ? 'It’s in the dashboard on this browser. Nothing was sent to InteractUp.' : 'They’ll use the contact you gave.'} If it’s urgent, <Out href={LINKS.partner}>message them on WhatsApp</Out>.</p></div>;
  return <form className="enquiry" onSubmit={send}><h2>{ask}</h2>
    <label>{orgLabel}<input name="org" required maxLength={120} autoComplete="organization" /></label>
    <label>Your name<input name="name" required maxLength={80} autoComplete="name" /></label>
    <label>Email or phone<input name="contact" required maxLength={120} /></label>
    <label>What do you have in mind?<textarea name="message" required rows={4} maxLength={1000} /></label>
    <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send to the team'}</button>
    {state === 'error' && <p role="alert">That didn’t send. Check your connection and try again, or <Out href={LINKS.partner}>message the team on WhatsApp</Out>.</p>}</form>;
}
