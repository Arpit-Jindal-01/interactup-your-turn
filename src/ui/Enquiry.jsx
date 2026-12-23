import { useEffect, useRef, useState } from 'react';
import { store, isLocal } from '../lib/store.js';
import { LINKS } from '../data/content.js';
import { Out } from './Chrome.jsx';
import Field from './Field.jsx';
import Mouth from './Mouth.jsx';
import { burst, cheer } from '../lib/sfx.js';

export default function Enquiry({ kind, orgLabel, ask, side = 'for', draft }) {
  const [state, setState] = useState('idle');
  const [msg, setMsg] = useState('');
  const box = useRef(null);
  useEffect(() => { if (draft) { setMsg(draft.text); setState('idle'); box.current?.scrollIntoView({ block: 'center' }); } }, [draft]);
  async function send(e) {
    e.preventDefault(); setState('sending');
    try { await store.sendEnquiry({ kind, ...Object.fromEntries(new FormData(e.target)) }); setState('sent'); setMsg(''); const r = box.current.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 120); cheer(); } catch (x) { console.error(x); setState('error'); }
  }
  const sent = state === 'sent';
  return <section className={`talk ${side}`} ref={box}><div className="talk-say"><h2>{sent ? (isLocal ? 'Saved in this demo' : 'The team has your message') : ask}</h2>
    <p>{sent ? (isLocal ? 'It’s in the demo dashboard. Nothing was sent to InteractUp.' : 'They’ll use the contact you gave.') : 'Your message goes straight to the InteractUp team’s dashboard. Nobody else can read it.'} {sent ? 'If it’s urgent, ' : 'Prefer to chat? '}<Out href={LINKS.partner}>message them on WhatsApp</Out>.</p><Mouth still act={state === 'sending'} grin={sent ? 1 : 0.5} side={side} /></div>
    {sent ? <p className="start"><button className="btn light" onClick={() => setState('idle')}>Send another</button></p>
      : <form onSubmit={send}><div className="two"><Field label={orgLabel} name="org" required maxLength={120} autoComplete="organization" /><Field label="Your name" name="name" required maxLength={80} autoComplete="name" /></div>
        <Field label="Email or phone" name="contact" required maxLength={120} />
        <Field area label="What do you have in mind?" name="message" required rows={4} maxLength={1000} value={msg} onChange={setMsg} />
        <button className="btn light" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send to the team'}</button>
        {state === 'error' && <p className="error" role="alert">That didn’t send. Check your connection and try again. Your message is still here.</p>}</form>}</section>;
}
