import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { registerServiceWorker } from './utils/pwa'
import { initPerformanceTracking } from './lib/performance'

// Initialize performance tracking for high traffic monitoring
initPerformanceTracking();

// Register service worker for PWA functionality only in production
// This prevents service worker issues during development
if (import.meta.env.PROD) {
  console.log('Registering service worker for production');
  registerServiceWorker();
} else {
  console.log('Service worker registration skipped in development mode');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
