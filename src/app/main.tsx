import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/global.css';
import '../styles/creator.css';
import '../styles/game3d.css';

const Game3D = lazy(() => import('../components/Stickverse3D').then((module) => ({ default: module.Stickverse3D })));

const root = document.getElementById('root');
if (!root) throw new Error('Application root was not found.');

createRoot(root).render(
  <Suspense fallback={<main className="app-shell menu-shell"><div className="menu-card"><span className="eyebrow">STICKVERSE</span><p>Loading the 3D game…</p></div></main>}>
    <Game3D />
  </Suspense>,
);
