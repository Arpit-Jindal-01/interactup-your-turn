import { useEffect, useState } from 'react';
import { store, demo, setDemo, configured, isOpen, newId, ist } from '../lib/store.js';
import { closing } from './Opportunities.jsx';
import Take from '../ui/Take.jsx';
import { useTitle } from '../ui/Chrome.jsx';

const TABS = { events: 'Events', review: 'Recordings', enquiries: 'Enquiries', topic: 'Today’s topic' };
export default function Team() {
  useTitle('Team dashboard');
  const [who, setWho] = useState(null);
  const [tab, setTab] = useState('events');
  const [err, setErr] = useState('');
  useEffect(() => { let off; if (demo || configured) store.onAdmin(setWho).then((f) => { off = f; }).catch(() => setErr('The dashboard didn’t load. Refresh to try again.')); return () => off?.(); }, []);
  if (!demo && !who?.admin) return <main className="page"><h1>Team dashboard</h1>
    <p className="lead">Post events, check recordings, read enquiries and set the day’s topic. No code needed.</p>
    <p className="start"><button className="btn" onClick={() => setDemo(true)}>Try the demo dashboard</button>
      {configured && !who?.email && <button className="btn line" onClick={() => store.signIn().catch(() => setErr('Sign-in didn’t finish. Try again.'))}>Team sign-in with Google</button>}</p>
    {who?.email && <p role="alert">{who.email} isn’t on the team list. Ask an admin to add it, or <button className="textlink" onClick={() => store.signOut()}>use another account</button>.</p>}
    {err && <p role="alert">{err}</p>}
    <p className="small">The demo works like the real one, but saves only in your browser.</p></main>;
  const Panel = { events: Events, review: Review, enquiries: Enquiries, topic: Topic }[tab];
  return <main className="page"><div className="split"><h1>Team dashboard</h1>{!demo && <button className="textlink" onClick={() => store.signOut()}>Sign out {who.email}</button>}</div>
    <nav className="tabs" aria-label="Dashboard">{Object.entries(TABS).map(([k, v]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}>{v}</button>)}</nav>
    <Panel /></main>;
}
const useList = (f) => { const [d, set] = useState(null); const load = () => f().then(set, () => set('error')); useEffect(() => { load(); }, []); return [d, load]; };
const State = ({ d, empty }) => d === null ? <p role="status">Loading…</p> : d === 'error' ? <p role="alert">This list didn’t load. Refresh to try again.</p> : !d.length ? <p>{empty}</p> : null;

function Events() {
  const blank = { title: '', desc: '', kind: '', who: '', closes: '', link: '' };
  const [list, load] = useList(store.listEvents);
  const [f, setF] = useState(blank);
  const [msg, setMsg] = useState('');
  const field = (k, label, p = {}) => <label>{label}<input value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...p} /></label>;
  async function save(e) {
    e.preventDefault();
    try { await store.saveEvent({ ...f, id: f.id || newId(), closes: f.closes || null }); setMsg(`Published “${f.title}”. It’s on the website now.`); setF(blank); load(); } catch { setMsg('That event wasn’t published. Check your connection and try again.'); }
  }
  return <div className="desk"><form onSubmit={save} className="enquiry"><h2>{f.id ? 'Edit event' : 'New event'}</h2>
    {field('title', 'Name', { required: true, maxLength: 120 })}
    <label>What happens<textarea required rows={3} maxLength={300} value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></label>
    <div className="two">{field('kind', 'Type', { placeholder: 'Debate', maxLength: 30 })}{field('who', 'Who can enter', { placeholder: 'Teams of 2', maxLength: 60 })}</div>
    <div className="two">{field('closes', 'Last day to apply', { type: 'date' })}{field('link', 'Application link', { type: 'url', required: true, placeholder: 'https://', pattern: 'https://.*' })}</div>
    <p className="start"><button className="btn">{f.id ? 'Save changes' : 'Publish event'}</button>{f.id && <button type="button" className="textlink" onClick={() => setF(blank)}>Cancel</button>}</p>
    <p role="status">{msg}</p></form>
    <div><h2>On the website</h2><p className="small">Events leave the website by themselves after their last day.</p><State d={list} empty="No events yet. Publish the first one." />
      <ul className="admin">{Array.isArray(list) && list.map((e) => <li key={e.id}><div><b>{e.title}</b><span className={isOpen(e) ? '' : 'off'}>{isOpen(e) ? closing(e) : 'Closed, hidden from visitors'}</span></div>
        <span className="start"><button className="textlink" onClick={() => { setF({ ...e, closes: e.closes || '' }); setMsg(''); }}>Edit</button><button className="textlink" onClick={async () => { if (confirm(`Remove “${e.title}” from the website?`)) { try { await store.deleteEvent(e.id); load(); } catch { setMsg('That event wasn’t removed. Try again.'); } } }}>Remove</button></span></li>)}</ul></div></div>;
}
function Review() {
  const [list, load] = useList(store.listPending);
  const [err, setErr] = useState('');
  const act = async (id, s) => { try { await store.review(id, s); setErr(''); load(); } catch { setErr('That didn’t save. Try again.'); } };
  return <><h2>Waiting for you to listen</h2><State d={list} empty="No recordings are waiting. New ones appear here when speakers send them in." />{err && <p role="alert">{err}</p>}
    {Array.isArray(list) && list.map((t) => <section key={t.id} className="pending"><h3>{t.topic.en}</h3><div className="chain">{t.takes.map((x) => <Take key={x.id} take={x} />)}</div>
      <p className="start"><button className="btn" disabled={!t.takes.every((x) => x.ok)} onClick={() => act(t.id, 'approved')}>Publish</button><button className="btn line" onClick={() => act(t.id, 'rejected')}>Don’t publish</button>
        <span className="small">{t.takes.every((x) => x.ok) ? 'Every speaker agreed to publishing.' : 'A speaker hasn’t agreed to publishing.'}</span></p></section>)}</>;
}
function Enquiries() {
  const [list] = useList(store.listEnquiries);
  return <><h2>Colleges and brands</h2><State d={list} empty="No enquiries yet. Messages from the college and brand pages arrive here." />
    <ul className="admin tall">{Array.isArray(list) && list.map((e) => <li key={e.id}><div><b>{e.org}</b><span>{e.kind === 'college' ? 'College' : 'Brand'}, {new Date(e.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span><p>{e.message}</p><p><b>{e.name}</b>, {e.contact}</p></div></li>)}</ul></>;
}
function Topic() {
  const [en, setEn] = useState(''), [hi, setHi] = useState(''), [msg, setMsg] = useState('');
  const [now, setNow] = useState(null);
  useEffect(() => { store.today().then(setNow); }, []);
  async function save(e) { e.preventDefault(); const topic = { id: 'team-' + ist(), en: en.trim(), hi: hi.trim() }; try { await store.setToday(ist(), topic); setNow(topic); setEn(''); setHi(''); setMsg('Published. It’s on the homepage until midnight.'); } catch { setMsg('The topic wasn’t published. Try again.'); } }
  return <form className="enquiry" onSubmit={save}><h2>Set today’s topic</h2>{now && <p>On the homepage now: <b>{now.en}</b></p>}
    <label>Topic, as a statement people can disagree with<input required maxLength={70} value={en} onChange={(e) => setEn(e.target.value)} /></label>
    <label>In Hindi (optional)<input lang="hi" maxLength={100} value={hi} onChange={(e) => setHi(e.target.value)} /></label>
    <button className="btn">Publish topic</button><p role="status">{msg}</p><p className="small">Tomorrow the site goes back to its own list of seven topics.</p></form>;
}
