import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import Duet from '../ui/Duet.jsx';
import Mouth from '../ui/Mouth.jsx';
import { burst } from '../lib/sfx.js';
import { toast } from '../ui/Toast.jsx';
import { ChainGhost, Problem } from '../ui/States.jsx';
import Headline from '../ui/Headline.jsx';
import Take from '../ui/Take.jsx';
import Recorder from '../ui/Recorder.jsx';
import { forgetTurn } from '../lib/turns.js';
import { store, postTake, other, isLocal } from '../lib/store.js';
import { useTitle, Out } from '../ui/Chrome.jsx';

export default function Thread() {
  const { id } = useParams();
  const go = useNavigate();
  const { state } = useLocation();
  const [speaking, setSpeaking] = useState(null);
  const [t, setT] = useState(undefined);
  const [me, setMe] = useState(null);
  const [asFriend, setAsFriend] = useState(false);
  const load = () => store.getThread(id).then(setT, () => setT('error'));
  useEffect(() => { setT(undefined); setAsFriend(false); load(); store.uid().then(setMe).catch(() => {}); }, [id]);
  const ready = !!t?.takes;
  useEffect(() => { if (ready && state?.fresh) { burst(innerWidth * 0.5, innerHeight * 0.62); go('.', { replace: true, state: null }); } }, [ready, state]);
  useTitle(t?.topic?.en);
  if (t === undefined) return <ChainGhost />;
  if (t === 'error') return <main className="page"><Problem title="This conversation didn’t load" retry={() => { setT(undefined); load(); }}>Check your connection, then try again.</Problem></main>;
  if (!t) return <main className="page"><h1>We can’t find this conversation</h1><p>{isLocal ? 'This preview saves conversations only in the browser that made them.' : 'Check that you copied the whole link.'} <Link to="/">Start one on today’s topic</Link>.</p></main>;
  const last = t.takes.at(-1);
  const waiting = last.uid && last.uid === me && !asFriend;
  const both = new Set(t.takes.map((x) => x.side)).size === 2;
  const post = async (take, audio) => { const n = await postTake({ thread: t, take, audio }); setAsFriend(false); if (n === id) { await load(); burst(innerWidth * 0.5, innerHeight * 0.62); } else go(`/t/${n}`, { state: { fresh: true } }); };
  return <main className="thread">
    <div className="stage-head"><p className={`status ${t.status}`}>{t.sample ? 'Sample' : { unlisted: 'Private link', pending: 'With the team', approved: 'Published', rejected: 'Private link' }[t.status]}</p>
      <Headline intro text={t.topic.en} hi={t.topic.hi} />{t.sample && <p className="lead">This is a sample with computer-read voices, so you can hear how it works. Reply to start a real one.</p>}
      {both && <Duet takes={t.takes} onTake={setSpeaking} plain />}</div>
    <div className="chain">
      {t.takes.map((x) => <Take key={x.id} take={x} speaking={speaking === x.id} mine={!!x.uid && x.uid === me} onRemove={() => t.takes.filter((y) => y.uid === me).length < 2 && forgetTurn(id)} />)}
      {!waiting && <Recorder key={t.takes.length} topic={t.topic.en} side={other(last.side)} invite={`${last.sample ? 'Disagree?' : last.name + ' is waiting for your answer.'} Your turn.`} onPost={post} />}
    </div>
    {waiting && <Share t={t} last={last} onFriend={() => setAsFriend(true)} />}
    {both && <Vote id={id} />}
    {both && t.owner === me && t.status === 'unlisted' && <section className="block feature"><h2>Want more people to hear it?</h2>
      {t.takes.every((x) => x.ok) ? <><p>Everyone here agreed to publishing. The InteractUp team listens before anything goes on the website.</p><button className="btn" onClick={async () => { try { await store.submitThread(id); toast('Sent to the team'); load(); } catch { toast('That didn’t send. Check your connection and try again.', 'bad'); } }}>Send it to the team</button></>
        : <p>Every speaker has to tick the publishing box first. Until then, only people with the link can open it.</p>}</section>}
    {t.status === 'pending' && <section className="block feature"><h2>The team has this one</h2><p>It will appear on the website if they approve it. Your link keeps working either way.</p></section>}
  </main>;
}

function Share({ t, last, onFriend }) {
  const [copied, setCopied] = useState(false);
  const url = `${location.origin}/t/${t.id}`;
  const msg = `“${t.topic.en}.” I’ve argued ${last.side}. You get 30 seconds to change my mind: ${url}`;
  return <section className="share" aria-labelledby="sh"><h2 id="sh">Your link is ready. Who’ll disagree with you?</h2>
    {isLocal && <p className="preview">Demo mode: this link opens only in this browser.</p>}
    <p className="start"><Out className="btn big" data-magnet="" href={`https://wa.me/?text=${encodeURIComponent(msg)}`}>Send on WhatsApp</Out>
      <button className="btn line big" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); toast('Link copied'); setTimeout(() => setCopied(false), 2500); } catch { prompt('Copy your link', url); } }}>{copied ? 'Link copied' : 'Copy link'}</button>
      {isLocal && <button className="textlink" onClick={onFriend}>Answer as your friend</button>}</p>
  </section>;
}
function Vote({ id }) {
  const [v, setV] = useState(null);
  useEffect(() => { store.votes(id).then(setV).catch(() => setV({ for: 0, against: 0, mine: null })); }, [id]);
  if (!v) return null;
  const total = v.for + v.against;
  const cast = async (side) => { const old = v; setV({ ...v, [side]: v[side] + 1, ...(v.mine && v.mine !== side && { [v.mine]: v[v.mine] - 1 }), mine: side }); try { await store.vote(id, side); } catch { setV(old); toast('Your vote didn’t count. Check your connection and try again.', 'bad'); } };
  return <section className="block vote"><h2>Who was more convincing?</h2>
    <div className={`ballots ${v.mine ? 'done' : ''}`}>{['for', 'against'].map((s) => { const share = v.mine ? v[s] / total : 0.5;
      return <button key={s} className={s} style={{ flexGrow: 0.28 + share }} aria-pressed={v.mine === s} onClick={() => v.mine !== s && cast(s)}>
        <Mouth still side={s} grin={v.mine ? share * 1.6 - 0.3 : 0.5} /><b>{s === 'for' ? 'For' : 'Against'}</b>{v.mine && <span>{Math.round(share * 100)}%</span>}</button>; })}</div>
    <p className="small" role="status">{v.mine ? `${total} ${total === 1 ? 'vote' : 'votes'} so far. You can change yours.` : 'Vote to see the result.'}</p></section>;
}
