// Modified script to handle service worker caching issues
(function() {
  // Check if the browser supports service workers
  if ('serviceWorker' in navigator) {
    // Add a flag to localStorage to control service worker behavior
    const forceReload = localStorage.getItem('nimelssa_force_reload') === 'true';
    const authExpired = localStorage.getItem('nimelssa_auth_checked_at') ? 
      (Date.now() - parseInt(localStorage.getItem('nimelssa_auth_checked_at') || '0')) > 3600000 : // 1 hour
      true;
    
    if (forceReload || authExpired) {
      console.log('Checking service worker status...');
      
      // Mark that we've checked auth recently
      localStorage.setItem('nimelssa_auth_checked_at', Date.now().toString());
      localStorage.removeItem('nimelssa_force_reload');
      
      // Handle caching issues by clearing cache if needed
      if (forceReload) {
        console.log('Force reload triggered, clearing caches');
        // Clear all caches
        if ('caches' in window) {
          caches.keys().then(function(cacheNames) {
            cacheNames.forEach(function(cacheName) {
              caches.delete(cacheName);
              console.log('Cache deleted:', cacheName);
            });
          });
        }
      }
      
      // Don't unregister service workers automatically, just update them
      navigator.serviceWorker.getRegistrations().then(function(registrations) {
        for (let registration of registrations) {
          registration.update();
          console.log('Service worker update triggered');
        }
      });
    } else {
      console.log('Service worker check skipped, last check was recent');
    }
    
    // Listen for auth-related errors and set flag to force reload
    window.addEventListener('nimelssa-auth-error', function() {
      console.log('Auth error detected, will force reload on next visit');
      localStorage.setItem('nimelssa_force_reload', 'true');
    });
  }
})();
