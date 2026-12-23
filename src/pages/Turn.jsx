import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import Stage from '../ui/Stage.jsx';
import { TOPICS } from '../data/content.js';
import { SAMPLES } from '../data/samples.js';
import { store } from '../lib/store.js';
import { useTitle } from '../ui/Chrome.jsx';

export function Topics() {
  useTitle('Topics');
  const [today, setToday] = useState(null);
  useEffect(() => { store.today().then(setToday); }, []);
  const list = today && !TOPICS.some((t) => t.id === today.id) ? [today, ...TOPICS] : TOPICS;
  return <main className="page"><h1>Pick a topic. Take a side.</h1>
    <p className="lead">One person has already spoken on each. You’ll take the other side.</p>
    <ul className="topics">{list.map((t) => { const s = SAMPLES.find((x) => x.topic.id === t.id)?.takes[0].side;
      return <li key={t.id} className={s ? (s === 'for' ? 'against' : 'for') : 'for'}><Link to={t.id === today?.id ? '/' : `/turn/${t.id}`}><b>{t.en}</b><span lang="hi">{t.hi}</span>
        <em>{t.id === today?.id ? 'Today’s topic' : s ? `You’ll argue ${s === 'for' ? 'against' : 'for'}` : 'Choose a side'}</em></Link></li>; })}</ul></main>;
}
export function TopicPage() {
  const { topicId } = useParams();
  const topic = TOPICS.find((t) => t.id === topicId);
  useTitle(topic?.en || 'Topic not found');
  if (!topic) return <main className="page"><h1>We don’t have that topic any more</h1><p><Link to="/turn">Pick another one</Link></p></main>;
  return <main><Stage key={topic.id} topic={topic} intro><p className="lead">Listen for 30 seconds, then record the other side. <Link to="/turn">All topics</Link></p></Stage></main>;
}
