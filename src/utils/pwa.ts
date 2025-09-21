// Register the service worker for PWA functionality
export const registerServiceWorker = async (): Promise<void> => {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js');
      console.log('Service Worker registered with scope:', registration.scope);
      
      // Check for updates to the service worker
      registration.onupdatefound = () => {
        const installingWorker = registration.installing;
        if (installingWorker) {
          installingWorker.onstatechange = () => {
            if (installingWorker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                console.log('New content is available; please refresh.');
                // You can show a notification to the user here
              } else {
                console.log('Content is cached for offline use.');
              }
            }
          };
        }
      };
    } catch (error) {
      console.error('Error registering service worker:', error);
    }
  }
};

// Define the BeforeInstallPromptEvent interface which is not in lib.dom.d.ts
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Extend Window interface to include our custom properties
declare global {
  interface Window {
    deferredPrompt: BeforeInstallPromptEvent | null;
  }
}

// Function to check if the app can be installed (PWA installation criteria met)
export const checkPwaInstallable = (): Promise<boolean> => {
  return new Promise((resolve) => {
    window.addEventListener('beforeinstallprompt', (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Save the event so it can be triggered later
      window.deferredPrompt = e as BeforeInstallPromptEvent;
      resolve(true);
    });
    
    // If the app is already installed or not installable, resolve with false
    setTimeout(() => {
      if (!window.deferredPrompt) {
        resolve(false);
      }
    }, 3000);
  });
};

// Function to show the PWA install prompt
export const showPwaInstallPrompt = async (): Promise<boolean> => {
  if (!window.deferredPrompt) {
    return false;
  }
  
  // Show the install prompt
  await window.deferredPrompt.prompt();
  
  // Wait for the user to respond to the prompt
  const choiceResult = await window.deferredPrompt.userChoice;
  
  // Clear the deferredPrompt
  window.deferredPrompt = null;
  
  return choiceResult.outcome === 'accepted';
};
