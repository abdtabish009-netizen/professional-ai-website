import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

const dismissBootShell = () => {
  const bootShell = document.getElementById('ee-boot-shell');
  const bootStyle = document.getElementById('ee-critical-boot-style');
  const isCrawler = document.documentElement.classList.contains('ee-crawler');

  if (!bootShell) {
    bootStyle?.remove();
    return;
  }

  if (isCrawler) {
    bootShell.remove();
    bootStyle?.remove();
    return;
  }

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      bootShell.classList.add('ee-boot-shell--hide');
      window.setTimeout(() => {
        bootShell.remove();
        bootStyle?.remove();
      }, 240);
    });
  });
};

dismissBootShell();

