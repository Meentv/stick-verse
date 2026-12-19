import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../styles/global.css';
import '../styles/menus.css';
import '../styles/creator.css';
import '../styles/adventure.css';

const root = document.getElementById('root');
if (!root) throw new Error('Application root was not found.');

createRoot(root).render(<App />);
