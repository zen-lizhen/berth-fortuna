import React, { Suspense, lazy, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { FilmPage } from './pages/FilmPage';
import type { ActiveTab } from './App';
import './index.css';

// The film is the front door; the numbers and the architecture load only when opened.
const App = lazy(() => import('./App'));

const ROUTES: Record<string, ActiveTab> = {
  '#/numbers': 'dashboard',
  '#/numbers/look-through': 'xray',
  '#/numbers/journal': 'journal',
  '#/architecture': 'architecture',
};

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

function Router() {
  const hash = useHash();
  const tab = ROUTES[hash.replace(/\/$/, '')];
  const onFilm = tab === undefined;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [onFilm]);
  useEffect(() => {
    document.title = onFilm ? 'Fortuna by Berth · a household finance agent, in a short film' : 'Fortuna by Berth · the numbers and architecture';
  }, [onFilm]);
  if (onFilm) return <FilmPage />;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
      <App tab={tab} />
    </Suspense>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router />
  </React.StrictMode>
);
