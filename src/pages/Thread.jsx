import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Headline from '../ui/Headline.jsx';
import Take from '../ui/Take.jsx';
import Recorder from '../ui/Recorder.jsx';
import { store, postTake, other, isLocal } from '../lib/store.js';
import { useTitle, Out } from '../ui/Chrome.jsx';

export default function Thread() {
  const { id } = useParams();
  const go = useNavigate();
  const [t, setT] = useState(undefined);
  const [me, setMe] = useState(null);
  const [asFriend, setAsFriend] = useState(false);
  const [note, setNote] = useState('');
  const load = () => store.getThread(id).then(setT, () => setT('error'));
  useEffect(() => { setT(undefined); setAsFriend(false); load(); store.uid().then(setMe).catch(() => {}); }, [id]);
  useTitle(t?.topic?.en);
  if (t === undefined) return <main className="page" aria-busy="true"><p role="status">Loading the conversation…</p></main>;
  if (t === 'error') return <main className="page"><h1>This conversation didn’t load</h1><p>Check your connection, then <button className="textlink" onClick={load}>try again</button>.</p></main>;
  if (!t) return <main className="page"><h1>We can’t find this conversation</h1><p>{isLocal ? 'This preview saves conversations only in the browser that made them.' : 'Check that you copied the whole link.'} <Link to="/">Start one on today’s topic</Link>.</p></main>;
  const last = t.takes.at(-1);
  const waiting = last.uid && last.uid === me && !asFriend;
  const both = new Set(t.takes.map((x) => x.side)).size === 2;
  const post = async (take, audio) => { const n = await postTake({ thread: t, take, audio }); setAsFriend(false); n === id ? load() : go(`/t/${n}`); };
  return <main className="thread">
    <div className="stage-head"><Headline text={t.topic.en} hi={t.topic.hi} />{t.sample && <p className="lead">This is a sample with computer-read voices, so you can hear how it works. Reply to start a real one.</p>}</div>
    <div className="chain">
      {t.takes.map((x) => <Take key={x.id} take={x} mine={!!x.uid && x.uid === me} />)}
      {!waiting && <Recorder key={t.takes.length} side={other(last.side)} invite={`${last.sample ? 'Disagree?' : last.name + ' is waiting for your answer.'} Your turn.`} onPost={post} />}
    </div>
    {waiting && <Share t={t} last={last} onFriend={() => setAsFriend(true)} />}
    {both && <Vote id={id} />}
    {both && t.owner === me && t.status === 'unlisted' && <section className="block feature"><h2>Want more people to hear it?</h2>
      {t.takes.every((x) => x.ok) ? <><p>Everyone here agreed to publishing. The InteractUp team listens before anything goes on the website.</p><button className="btn" onClick={async () => { try { await store.submitThread(id); setNote(''); load(); } catch { setNote('That didn’t send. Try again.'); } }}>Send it to the team</button></>
        : <p>Every speaker has to tick the publishing box first. Until then, only people with the link can open it.</p>}{note && <p role="alert">{note}</p>}</section>}
    {t.status === 'pending' && <section className="block feature"><h2>The team has this one</h2><p>It will appear on the website if they approve it. Your link keeps working either way.</p></section>}
  </main>;
}

function Share({ t, last, onFriend }) {
  const [copied, setCopied] = useState(false);
  const url = `${location.origin}/t/${t.id}`;
  const msg = `“${t.topic.en}.” I’ve argued ${last.side}. You get 30 seconds to change my mind: ${url}`;
  return <section className="share" aria-labelledby="sh"><h2 id="sh">Your link is ready. Who’ll disagree with you?</h2>
    {isLocal && <p className="preview">Preview: this link opens only in this browser until the site is connected to its database.</p>}
    <p className="start"><Out className="btn" href={`https://wa.me/?text=${encodeURIComponent(msg)}`}>Send on WhatsApp</Out>
      <button className="btn line" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); } catch { prompt('Copy your link', url); } }}>{copied ? 'Link copied' : 'Copy link'}</button>
      {isLocal && <button className="textlink" onClick={onFriend}>Answer as your friend</button>}</p>
  </section>;
}
function Vote({ id }) {
  const [v, setV] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => { store.votes(id).then(setV).catch(() => setV({ for: 0, against: 0, mine: null })); }, [id]);
  if (!v) return null;
  const total = v.for + v.against;
  const cast = async (side) => { const old = v; setErr(false); setV({ ...v, [side]: v[side] + 1, ...(v.mine && v.mine !== side && { [v.mine]: v[v.mine] - 1 }), mine: side }); try { await store.vote(id, side); } catch { setV(old); setErr(true); } };
  return <section className="block vote"><h2>Who was more convincing?</h2>
    <div className="ballots">{['for', 'against'].map((s) => <button key={s} className={s} aria-pressed={v.mine === s} disabled={v.mine === s} onClick={() => cast(s)}>
      <b>{s === 'for' ? 'For' : 'Against'}</b>{v.mine && <span>{Math.round((v[s] / total) * 100)}%</span>}</button>)}</div>
    <p className="small" role="status">{v.mine ? `${total} ${total === 1 ? 'vote' : 'votes'} so far. You can change yours.` : 'Vote to see the result.'}</p>
    {err && <p role="alert">Your vote didn’t count. Check your connection and try again.</p>}</section>;
}
