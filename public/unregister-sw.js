// Script to unregister any previously installed service workers
(function() {
  // Check if the browser supports service workers
  if ('serviceWorker' in navigator) {
    // Get all service worker registrations
    navigator.serviceWorker.getRegistrations()
      .then(function(registrations) {
        // Loop through all registrations and unregister them
        for (let registration of registrations) {
          registration.unregister();
          console.log('Service worker unregistered successfully');
        }
      })
      .catch(function(error) {
        console.error('Error unregistering service worker:', error);
      });
  }
})();
