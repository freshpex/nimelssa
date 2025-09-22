import { getSupabaseClient } from './supabase';

/**
 * Performs an aggressive, production-safe, synchronous recovery for a broken auth state.
 * This function does not wait for async operations and immediately redirects.
 */
export function recoverAuthState() {
  console.warn('RECOVERY: Forcing immediate logout and redirection...');
  
  // Prevent this from running multiple times in a loop
  if ((window as any)._authRecoveryTriggered) {
    return;
  }
  (window as any)._authRecoveryTriggered = true;

  const supabase = getSupabaseClient();

  // 1. Attempt to sign out, but don't wait for it.
  if (supabase) {
    supabase.auth.signOut().catch(err => {
      console.error('Recovery: Supabase sign-out failed in background, but proceeding.', err);
    });
  }

  // 2. Clear all relevant client-side storage immediately.
  try {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('sb-') || key.startsWith('supabase') || key.startsWith('nimelssa')) {
        localStorage.removeItem(key);
      }
    });
    sessionStorage.clear();
    console.log('Recovery: Cleared client-side storage.');

    // 3. Set the flag for the service worker to unregister itself on the next load.
    localStorage.setItem('force_reload', 'true');
  } catch (error) {
    console.error('Recovery: Error during storage cleanup.', error);
  } finally {
    // 4. Force an immediate redirection to the login page.
    window.location.href = '/login';
  }
}
