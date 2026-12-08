import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@fontsource/atkinson-hyperlegible-next/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/features.css';
import { SettingsProvider } from './state/settings';
import { App } from './App';
import { preloadForPath } from './learn/catalog';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { startPwa } from './pwa';

startPwa();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: (n) => Math.min(30_000, 2_000 * 2 ** n),
      refetchOnWindowFocus: true,
    },
  },
});

// Se si apre direttamente un articolo, il suo testo si scarica prima di disegnare (niente «lampo» di caricamento).
void preloadForPath(window.location.pathname).then(() =>
  createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <BrowserRouter>
          <AppErrorBoundary>
            <App />
          </AppErrorBoundary>
        </BrowserRouter>
      </SettingsProvider>
    </QueryClientProvider>
  </StrictMode>,
  ),
);
