import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Link, useRouteError } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import '@fontsource-variable/anybody/standard.css';
import '@fontsource/hind/latin-400.css';
import '@fontsource/hind/latin-600.css';
import '@fontsource/hind/devanagari-600.css';
import './styles.css';
import Shell from './ui/Chrome.jsx';
import PageHero from './ui/PageHero.jsx';
import Mouth from './ui/Mouth.jsx';
import Home from './pages/Home.jsx';
import { Topics, TopicPage } from './pages/Turn.jsx';
import Thread from './pages/Thread.jsx';

const page = (load) => () => load().then((m) => ({ Component: m.default }));
const Missing = () => <main className="page"><PageHero title="This page has gone quiet" lead="The link may be old or mistyped." art={<Mouth zipped side="for" />}><p className="start"><Link className="btn big" data-magnet="" to="/">Go to today’s topic</Link></p></PageHero></main>;
function Crash() {
  console.error(useRouteError());
  return <main className="page"><h1>This page didn’t load</h1><p className="lead">The site may have been updated while you were here. Refreshing usually fixes it.</p><p className="start"><button className="btn" onClick={() => location.reload()}>Refresh the page</button></p></main>;
}
// A fresh visit starts at the top. Refresh, back and forward keep their place.
if (performance.getEntriesByType('navigation')[0]?.type === 'navigate') { try { sessionStorage.removeItem('react-router-scroll-positions'); } catch { /* private mode */ } }
const router = createBrowserRouter([
  { path: '/poster', lazy: page(() => import('./pages/Poster.jsx')), HydrateFallback: () => null },
  { element: <Shell />, errorElement: <Crash />, HydrateFallback: () => null, children: [
    { index: true, element: <Home /> },
    { path: 'turn', element: <Topics /> },
    { path: 'turn/:topicId', element: <TopicPage /> },
    { path: 't/:id', element: <Thread /> },
    { path: 'opportunities', lazy: page(() => import('./pages/Opportunities.jsx')) },
    { path: 'colleges', lazy: page(() => import('./pages/Colleges.jsx')) },
    { path: 'brands', lazy: page(() => import('./pages/Brands.jsx')) },
    { path: 'about', lazy: page(() => import('./pages/About.jsx')) },
    { path: 'privacy', lazy: page(() => import('./pages/Privacy.jsx')) },
    { path: 'team', lazy: page(() => import('./pages/Team.jsx')) },
    { path: '*', element: <Missing /> },
  ] },
]);
createRoot(document.getElementById('root')).render(<RouterProvider router={router} />);
