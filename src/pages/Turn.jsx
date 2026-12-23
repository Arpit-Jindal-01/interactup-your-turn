import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import Stage from '../ui/Stage.jsx';
import { TOPICS } from '../data/content.js';
import { SAMPLES } from '../data/samples.js';
import { store } from '../lib/store.js';
import PageHero from '../ui/PageHero.jsx';
import Mouth from '../ui/Mouth.jsx';
import { myTurns } from '../lib/turns.js';
import { useTitle } from '../ui/Chrome.jsx';

export function Topics() {
  useTitle('Topics');
  const [today, setToday] = useState(null);
  const [turns] = useState(myTurns);
  useEffect(() => { store.today().then(setToday); }, []);
  const list = today && !TOPICS.some((t) => t.id === today.id) ? [today, ...TOPICS] : TOPICS;
  const done = (t) => turns.find((x) => x.topic.id === t.id), n = list.filter(done).length;
  return <main className="page topics-page"><PageHero title="Pick a topic. Take a side." lead="One person has already spoken on each. You’ll take the other side."
      art={<div className="tally"><p className="mouths" aria-hidden="true">{list.map((t) => <Mouth key={t.id} still side={done(t)?.side || 'for'} zipped={!done(t)} grin={1} />)}</p>
        <p>{n ? `You’ve spoken on ${n} of ${list.length}.` : `${list.length} topics, and you haven’t spoken on any yet.`}</p></div>} />
    <ul className="topics">{list.map((t) => { const s = SAMPLES.find((x) => x.topic.id === t.id)?.takes[0].side, mine = done(t), side = s ? (s === 'for' ? 'against' : 'for') : 'for';
      return <li key={t.id} className={side}><Link data-cursor={mine ? 'Go again' : 'Take this side'} to={t.id === today?.id ? '/' : `/turn/${t.id}`} state={t.id === today?.id ? { speak: true } : undefined}><b>{t.en}</b><span lang="hi">{t.hi}</span>
        <em>{t.id === today?.id && 'Today’s topic. '}{s ? `You’ll argue ${side}` : 'Choose a side'}</em></Link></li>; })}</ul>
    {!!turns.length && <section className="stack yours"><h2>Your conversations</h2><ul>{turns.map((t) => <li key={t.id}><Link className={t.side} to={`/t/${t.id}`}><b>{t.topic.en}</b><span>You argued {t.side}</span></Link></li>)}</ul>
      <p className="small">This list lives only in this browser.</p></section>}</main>;
}
export function TopicPage() {
  const { topicId } = useParams();
  const topic = TOPICS.find((t) => t.id === topicId);
  useTitle(topic?.en || 'Topic not found');
  if (!topic) return <main className="page"><PageHero title="We don’t have that topic any more" art={<Mouth zipped side="for" />}><p className="start"><Link className="btn big" to="/turn">Pick another one</Link></p></PageHero></main>;
  return <main><Stage key={topic.id} topic={topic} intro><p className="lead">Listen for 30 seconds, then record the other side. <Link to="/turn">All topics</Link></p></Stage></main>;
}
