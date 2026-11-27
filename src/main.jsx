import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { StoreProvider } from './store';
import { ToastProvider } from './components/Toast';
import './styles/global.css';
import './styles/site.css';
import './styles/app.css';
import './styles/experience.css';

// HashRouter works on any static host (XAMPP, GitHub Pages) without server rewrites.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <StoreProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </StoreProvider>
    </HashRouter>
  </StrictMode>
);
