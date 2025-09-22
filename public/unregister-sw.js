// Enhanced script to handle service worker and auth persistence issues
(function() {
  // Log script execution to help with debugging
  console.log('Running service worker management script');
  
  // Check if the browser supports service workers
  if ('serviceWorker' in navigator) {
    // Control flags from localStorage
    const forceReload = localStorage.getItem('nimelssa_force_reload') === 'true';
    const lastAuthCheck = parseInt(localStorage.getItem('nimelssa_auth_checked_at') || '0');
    const authExpired = !lastAuthCheck || (Date.now() - lastAuthCheck) > 1800000; // 30 minutes
    const hasAuthData = localStorage.getItem('nimelssa_supabase_auth') || localStorage.getItem('nimelssa_user');
    
    // Function to clear auth-related caches
    const clearAuthCaches = async () => {
      if ('caches' in window) {
        try {
          const cacheNames = await caches.keys();
          const authCaches = cacheNames.filter(name => 
            name.includes('auth') || 
            name.includes('nimelssa') ||
            name.includes('supabase')
          );
          
          if (authCaches.length > 0) {
            console.log('Clearing auth-related caches:', authCaches);
            await Promise.all(authCaches.map(name => caches.delete(name)));
          }
        } catch (err) {
          console.error('Error clearing caches:', err);
        }
      }
    };
    
    // Function to handle auth issues
    const fixAuthIssues = async () => {
      console.log('Checking for potential auth issues...');
      
      // Clear any force reload flag 
      localStorage.removeItem('nimelssa_force_reload');
      
      // If we have auth data but no recent check, something might be wrong
      if (hasAuthData && authExpired) {
        console.log('Auth data exists but might be stale, refreshing...');
        // Trigger a storage event to force auth refresh in the app
        localStorage.setItem('nimelssa_auth_refresh_trigger', Date.now().toString());
      }
      
      // If we need to force reload due to detected issues
      if (forceReload) {
        console.log('Force reload triggered, clearing caches');
        
        // Clear all auth-related caches
        await clearAuthCaches();
        
        // Clear auth timestamps to force a fresh check
        localStorage.removeItem('nimelssa_auth_checked_at');
        localStorage.setItem('nimelssa_auth_refresh_trigger', Date.now().toString());
        
        // Dispatch an event that can be caught by the app
        window.dispatchEvent(new CustomEvent('nimelssa-cache-cleared'));
      }
    };
    
    // Function to update service workers safely
    const updateServiceWorkers = async () => {
      try {
        console.log('Checking service worker registrations...');
        const registrations = await navigator.serviceWorker.getRegistrations();
        
        if (registrations.length === 0) {
          console.log('No service workers registered');
          return;
        }
        
        console.log(`Found ${registrations.length} service worker registrations`);
        
        // Update each service worker
        for (const registration of registrations) {
          if (forceReload) {
            // If we're forcing a reload, unregister problematic service workers
            console.log('Unregistering service worker:', registration.scope);
            await registration.unregister();
          } else {
            // Otherwise just update them
            console.log('Updating service worker:', registration.scope);
            await registration.update();
          }
        }
      } catch (err) {
        console.error('Error managing service workers:', err);
      }
    };
    
    // Run our maintenance tasks
    Promise.all([
      fixAuthIssues(),
      updateServiceWorkers()
    ]).then(() => {
      console.log('Service worker and auth management completed');
    }).catch(err => {
      console.error('Error in service worker management:', err);
    });
    
    // Listen for auth-related errors and set flag to force reload
    window.addEventListener('nimelssa-auth-error', function() {
      console.warn('Auth error detected, will force reload on next visit');
      localStorage.setItem('nimelssa_force_reload', 'true');
      
      // Immediately try to fix by clearing only auth-related caches
      clearAuthCaches().then(() => {
        console.log('Auth caches cleared due to auth error');
      });
    });
  }
})();
