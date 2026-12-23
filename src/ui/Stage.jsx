import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { showMic } from './Chrome.jsx';
import { store, postTake, other } from '../lib/store.js';
import { SAMPLES } from '../data/samples.js';
import Headline from './Headline.jsx';
import Take from './Take.jsx';
import Recorder from './Recorder.jsx';
import Mouth from './Mouth.jsx';

/** One topic, two sides: someone has spoken on one, the other is waiting for you. */
export default function Stage({ topic, intro, as, children }) {
  const go = useNavigate();
  const { state } = useLocation();
  useEffect(() => { if (state?.speak) { const t = setTimeout(showMic, 450); return () => clearTimeout(t); } }, [state]);
  const [thread, setThread] = useState(() => SAMPLES.find((s) => s.topic.id === topic.id) || null);
  const [side, setSide] = useState(null);
  useEffect(() => {
    let live = true;
    store.listApproved().then((all) => { const t = all.find((x) => x.topic.en === topic.en); if (live && t) setThread(t); }).catch(() => {});
    return () => { live = false; };
  }, [topic.en]);
  const opener = thread?.takes.at(-1);
  const mine = opener ? other(opener.side) : side;
  const post = async (take, audio) => go(`/t/${await postTake({ thread, topic, take, audio })}`, { state: { fresh: true } });
  const rec = (s, invite) => <Recorder key={'r' + s} side={s} big topic={topic.en} invite={invite} onPost={post} />;
  const pick = (s) => <section key={'p' + s} className={`take big recorder ${s}`}><Mouth side={s} zipped /><header><strong>{s === 'for' ? 'For' : 'Against'}</strong></header><p className="invite">Nobody has spoken yet. Go first.</p><div className="start"><button className="btn light" onClick={() => setSide(s)}>Speak {s}</button></div></section>;
  const cell = (s) => opener?.side === s ? <Take key={opener.id} take={opener} big /> : mine === s ? rec(s, opener ? `${opener.sample ? 'This side' : opener.name + ' made a point. This side'} is still quiet. Your turn.` : null) : pick(s);
  return <section className="stage">
    <div className="stage-head"><Headline as={as} text={topic.en} hi={topic.hi} intro={intro} />{children}</div>
    <div className={`halves ${opener?.side === 'against' ? 'flip' : ''}`}>{cell('for')}{cell('against')}</div>
  </section>;
}
