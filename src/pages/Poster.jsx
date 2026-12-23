import { useSearchParams } from 'react-router';
import { TOPICS } from '../data/content.js';
import PosterSheet from '../ui/PosterSheet.jsx';
export default function Poster() {
  const [q] = useSearchParams();
  const topic = TOPICS.find((t) => t.id === q.get('t')) || TOPICS[0];
  return <main className="print"><p className="noprint"><button className="btn" onClick={() => window.print()}>Print or save as PDF</button> <a href="/colleges">Back to colleges</a></p><PosterSheet topic={topic} college={(q.get('c') || '').slice(0, 60)} /></main>;
}
