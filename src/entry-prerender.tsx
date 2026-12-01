import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.tsx';

export function renderRoute(urlPath: string): string {
  return renderToString(
    <StaticRouter location={urlPath}>
      <App />
    </StaticRouter>
  );
}
