import { lazy, Suspense, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router';
import '@fontsource-variable/anybody/standard.css';
import '@fontsource/hind/latin-400.css';
import '@fontsource/hind/latin-600.css';
import '@fontsource/hind/devanagari-600.css';
import './styles.css';
import { Header, Footer, DemoBar } from './ui/Chrome.jsx';
import { stopAll } from './lib/voice.js';
import Home from './pages/Home.jsx';
import { Topics, TopicPage } from './pages/Turn.jsx';
import Thread from './pages/Thread.jsx';
const Opportunities = lazy(() => import('./pages/Opportunities.jsx'));
const Colleges = lazy(() => import('./pages/Colleges.jsx'));
const Brands = lazy(() => import('./pages/Brands.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Privacy = lazy(() => import('./pages/Privacy.jsx'));
const Team = lazy(() => import('./pages/Team.jsx'));
const Poster = lazy(() => import('./pages/Poster.jsx'));
const Missing = () => <main className="page"><h1>This page doesn’t exist</h1><p>The link may be old. <a href="/">Go to today’s topic</a>.</p></main>;

function App() {
  const { pathname } = useLocation();
  useEffect(() => { stopAll(); window.scrollTo(0, 0); }, [pathname]);
  if (pathname === '/poster') return <Suspense><Poster /></Suspense>;
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <DemoBar /><Header />
    <div id="main" tabIndex={-1}>
      <Suspense fallback={<main className="page" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/turn" element={<Topics />} />
          <Route path="/turn/:topicId" element={<TopicPage />} />
          <Route path="/t/:id" element={<Thread />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/colleges" element={<Colleges />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/team" element={<Team />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </Suspense>
    </div>
    <Footer />
  </>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
