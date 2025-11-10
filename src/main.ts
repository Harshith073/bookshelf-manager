/**
 * Main entry point for the Personal Library Manager
 */

import { UIController } from '@/controllers/UIController';
import { libraryService } from '@/services/LibraryService';
import { errorTracker, performanceMonitor } from '@/utils/monitoring';
import { initTheme } from '@/utils/theme';
import './styles/main.css';

// Initialize performance monitoring
performanceMonitor.mark('app-start');

// Initialize error tracking
errorTracker.init();

/**
 * Initialize the application
 */
async function initApp(): Promise<void> {
  try {
    performanceMonitor.mark('init-start');

    // Initialize theme
    initTheme();

    // Initialize library service
    await libraryService.init();

    // Initialize UI
    const uiController = new UIController(libraryService);
    uiController.init();

    // Make accessible for debugging in development
    if (import.meta.env.DEV) {
      (window as { library?: typeof libraryService; ui?: UIController }).library =
        libraryService;
      (window as { library?: typeof libraryService; ui?: UIController }).ui = uiController;
    }

    performanceMonitor.mark('init-end');
    performanceMonitor.measure('init-duration', 'init-start', 'init-end');
    performanceMonitor.measure('app-total', 'app-start', 'init-end');

    // Log web vitals in development
    if (import.meta.env.DEV) {
      performanceMonitor.logWebVitals();
    }

    console.warn('✅ Personal Library Manager initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize application:', error);
    errorTracker.captureError(error instanceof Error ? error : new Error(String(error)), {
      component: 'main',
      action: 'initApp',
    });

    // Show user-friendly error
    document.body.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; height: 100vh; flex-direction: column; font-family: sans-serif;">
        <h1>😞 Oops! Something went wrong</h1>
        <p>We couldn't load the application. Please try refreshing the page.</p>
        <button onclick="location.reload()" style="padding: 12px 24px; font-size: 16px; cursor: pointer; border-radius: 8px; border: none; background: #4a90e2; color: white; margin-top: 20px;">
          Refresh Page
        </button>
      </div>
    `;
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void initApp());
} else {
  void initApp();
}

// Register service worker for PWA
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.warn('✅ Service Worker registered:', registration);
      })
      .catch((error) => {
        console.error('❌ Service Worker registration failed:', error);
      });
  });
}
