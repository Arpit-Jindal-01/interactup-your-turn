import { startTransition, useCallback, useEffect, useState, ViewTransition } from 'react';
import { store, demo, setDemo, configured, isOpen, newId, ist } from '../lib/store.js';
import { closing, byDate, EventRow } from '../ui/Events.jsx';
import Take from '../ui/Take.jsx';
import Field from '../ui/Field.jsx';
import PageHero from '../ui/PageHero.jsx';
import Mouth from '../ui/Mouth.jsx';
import Headline from '../ui/Headline.jsx';
import { useTitle } from '../ui/Chrome.jsx';
import { ask, toast } from '../ui/Toast.jsx';
import { Empty, Loading, Problem } from '../ui/States.jsx';

const FAIL = 'Check your connection and try again.';
function useList(load) {
  const [data, set] = useState(null);
  const again = useCallback(() => load().then(set, () => set('error')), [load]);
  useEffect(() => { again(); }, [again]);
  return { data, again, count: Array.isArray(data) ? data.length : null };
}
const List = ({ of, empty, children }) => of.data === null ? <Loading /> : of.data === 'error' ? <Problem title="This list didn’t load" retry={of.again}>{FAIL}</Problem> : !of.data.length ? empty : children(of.data);

export default function Team() {
  useTitle('Team dashboard');
  const [who, setWho] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { let off; if (demo || configured) store.onAdmin(setWho).then((f) => { off = f; }).catch(() => setErr('The dashboard didn’t load. Refresh to try again.')); return () => off?.(); }, []);
  if (demo || who?.admin) return <Desk who={who} />;
  return <main className="page"><PageHero title="Run the whole site from here" lead="Post events, check recordings, read enquiries and set the day’s topic. No code needed." art={<div className="pair"><Mouth side="for" /><Mouth side="against" /></div>}>
    <p className="start"><button className="btn big" data-magnet="" onClick={() => setDemo(true)}>Try the demo dashboard</button>
      {configured && !who?.email && <button className="btn line" onClick={() => store.signIn().catch(() => setErr('Sign-in didn’t finish. Try again.'))}>Team sign-in with Google</button>}</p>
    <p className="small">The demo works like the real one, but saves only in your browser.</p>
    {who?.email && <p role="alert">{who.email} isn’t on the team list. Ask an admin to add it, or <button className="inline" onClick={() => store.signOut()}>use another account</button>.</p>}
    {err && <p role="alert">{err}</p>}</PageHero></main>;
}

function Desk({ who }) {
  const [tab, setTab] = useState('events');
  const events = useList(store.listEvents), pending = useList(store.listPending), mail = useList(store.listEnquiries);
  const [topic, setTopic] = useState(null);
  useEffect(() => { store.today().then(setTopic); }, []);
  const live = Array.isArray(events.data) ? events.data.filter((e) => isOpen(e)).length : null;
  const TABS = [['events', live, live === 1 ? 'open event' : 'open events'], ['review', pending.count, pending.count === 1 ? 'recording to check' : 'recordings to check'], ['enquiries', mail.count, mail.count === 1 ? 'enquiry' : 'enquiries'], ['topic', null, 'Today’s topic']];
  return <main className="page desk"><div className="split"><h1>Team dashboard</h1>{!demo && <button className="textlink" onClick={() => store.signOut()}>Sign out {who.email}</button>}</div>
    <nav className="tiles" aria-label="Dashboard">{TABS.map(([k, n, label]) => <button key={k} aria-current={tab === k ? 'page' : undefined} className={k === 'review' && n ? 'due' : ''} onClick={() => startTransition(() => setTab(k))}>
      <b>{k === 'topic' ? <span className="mini-topic">{topic?.en || '…'}</span> : n ?? '…'}</b><span>{label}</span>{tab === k && <ViewTransition name="tile-line" share="nav-line" default="none"><i aria-hidden="true" /></ViewTransition>}</button>)}</nav>
    <ViewTransition key={tab} enter="page-in" exit="page-out" default="none"><div>
      {tab === 'events' ? <Events list={events} /> : tab === 'review' ? <Review list={pending} /> : tab === 'enquiries' ? <Enquiries list={mail} /> : <Topic now={topic} onSet={setTopic} />}</div></ViewTransition></main>;
}
const BLANK = { title: '', desc: '', kind: '', who: '', closes: '', link: '' };
function Events({ list }) {
  const [f, setF] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: f[k] || '', onChange: (v) => setF((x) => ({ ...x, [k]: v })) });
  async function save(e) {
    e.preventDefault(); setBusy(true);
    try { await store.saveEvent({ ...f, id: f.id || newId(), closes: f.closes || null }); toast(f.id ? 'Changes saved' : `“${f.title}” is on the website`); setF(BLANK); list.again(); } catch { toast(`That event wasn’t published. ${FAIL}`, 'bad'); }
    setBusy(false);
  }
  async function remove(e) {
    if (!(await ask({ title: `Remove “${e.title}”?`, body: 'Visitors will stop seeing it straight away.', action: 'Remove event' }))) return;
    try { await store.deleteEvent(e.id); toast('Event removed'); list.again(); } catch { toast(`That event wasn’t removed. ${FAIL}`, 'bad'); }
  }
  return <div className="work"><form onSubmit={save} id="event-form"><h2>{f.id ? 'Edit event' : 'New event'}</h2>
    <Field label="Name" required maxLength={120} {...bind('title')} />
    <Field area label="What happens" required rows={3} maxLength={300} {...bind('desc')} />
    <div className="two"><Field label="Type" placeholder="Debate" maxLength={30} {...bind('kind')} /><Field label="Who can enter" placeholder="Teams of 2" maxLength={60} {...bind('who')} /></div>
    <div className="two"><Field label="Last day to apply" type="date" hint="It hides itself after this. " {...bind('closes')} /><Field label="Application link" type="url" required placeholder="https://" pattern="https://.*" {...bind('link')} /></div>
    <p className="start"><button className="btn" disabled={busy}>{busy ? 'Saving…' : f.id ? 'Save changes' : 'Publish event'}</button>{f.id && <button type="button" className="textlink" onClick={() => setF(BLANK)}>Cancel</button>}</p></form>
    <div className="stack"><section className="preview-box"><h3>How visitors will see it</h3><EventRow e={f} preview /></section>
      <h2>On the website</h2><List of={list} empty={<Empty title="No events yet">Publish the first one with the form.</Empty>}>{(all) => <ul className="admin">{[...all].sort(byDate).map((e) => <li key={e.id} className={isOpen(e) ? '' : 'off'}><div><b>{e.title}</b><span>{isOpen(e) ? closing(e) : 'Closed, hidden from visitors'}</span></div>
        <span className="start"><button className="textlink" onClick={() => { setF({ ...BLANK, ...e, closes: e.closes || '' }); document.getElementById('event-form').scrollIntoView({ block: 'start' }); }}>Edit</button><button className="textlink" onClick={() => remove(e)}>Remove</button></span></li>)}</ul>}</List></div></div>;
}
function Review({ list }) {
  const act = async (t, s) => { try { await store.review(t.id, s); toast(s === 'approved' ? 'Published on the website' : 'Kept private'); list.again(); } catch { toast(`That didn’t save. ${FAIL}`, 'bad'); } };
  return <div className="stack"><h2>Listen before you publish</h2><List of={list} empty={<Empty title="All caught up">New recordings appear here when speakers send them in.</Empty>}>{(all) => all.map((t) => { const ok = t.takes.every((x) => x.ok);
    return <section key={t.id} className="case"><div className="split"><h3>{t.topic.en}</h3><p className={`status ${ok ? 'approved' : 'rejected'}`}>{ok ? 'Every speaker agreed' : 'A speaker hasn’t agreed'}</p></div><div className="chain">{t.takes.map((x) => <Take key={x.id} take={x} />)}</div>
      <p className="start"><button className="btn" disabled={!ok} onClick={() => act(t, 'approved')}>Publish</button><button className="btn line" onClick={() => act(t, 'rejected')}>Don’t publish</button></p></section>; })}</List></div>;
}
function Enquiries({ list }) {
  const [kind, setKind] = useState('all');
  return <div className="stack"><h2>Colleges and brands</h2><List of={list} empty={<Empty title="No enquiries yet">Messages from the college and brand pages arrive here.</Empty>}>{(all) => { const some = all.filter((e) => kind === 'all' || e.kind === kind);
    return <><div className="chips" role="group" aria-label="Show">{[['all', 'All'], ['college', 'Colleges'], ['brand', 'Brands']].map(([k, t]) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{t}</button>)}</div>
      {some.length ? <ul className="letters">{some.map((e) => <li key={e.id} className={e.kind === 'college' ? 'for' : 'against'}><header><b>{e.org}</b><span>{e.kind === 'college' ? 'College' : 'Brand'}, {new Date(e.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span></header><p>{e.message}</p><footer>{e.name}, <b>{e.contact}</b></footer></li>)}</ul> : <p>None of these yet.</p>}</>; }}</List></div>;
}
function Topic({ now, onSet }) {
  const [en, setEn] = useState(''), [hi, setHi] = useState(''), [busy, setBusy] = useState(false);
  async function save(e) { e.preventDefault(); setBusy(true); const topic = { id: 'team-' + ist(), en: en.trim(), hi: hi.trim() }; try { await store.setToday(ist(), topic); onSet(topic); setEn(''); setHi(''); toast('It’s on the homepage until midnight'); } catch { toast(`The topic wasn’t published. ${FAIL}`, 'bad'); } setBusy(false); }
  return <div className="work"><form onSubmit={save}><h2>Set today’s topic</h2>
    <Field label="A statement people can disagree with" required maxLength={70} value={en} onChange={setEn} />
    <Field label="In Hindi (optional)" lang="hi" maxLength={100} value={hi} onChange={setHi} />
    <p className="start"><button className="btn" disabled={busy}>{busy ? 'Publishing…' : 'Publish topic'}</button></p><p className="small">Tomorrow the site goes back to its own list of seven topics.</p></form>
    <section className="preview-box"><h3>{en.trim() ? 'How it will look' : 'On the homepage now'}</h3><Headline as="p" text={en.trim() || now?.en || '…'} hi={en.trim() ? hi : now?.hi} /></section></div>;
}
