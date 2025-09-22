import { createClient } from '@supabase/supabase-js';

// Get Supabase URL and key from environment variables
let supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
let supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Fallback to window.ENV if available (useful for environments where .env variables aren't loaded properly)
if (typeof window !== 'undefined' && 'ENV' in window && (window as any).ENV) {
  supabaseUrl = (window as any).ENV.VITE_SUPABASE_URL || supabaseUrl;
  supabaseAnonKey = (window as any).ENV.VITE_SUPABASE_ANON_KEY || supabaseAnonKey;
}

// Fallback to localStorage for debugging purposes
if ((!supabaseUrl || !supabaseAnonKey) && typeof localStorage !== 'undefined') {
  const savedUrl = localStorage.getItem('supabase_url');
  const savedKey = localStorage.getItem('supabase_key');
  
  if (savedUrl && savedKey) {
    console.log('Using Supabase credentials from localStorage');
    supabaseUrl = savedUrl;
    supabaseAnonKey = savedKey;
  }
}

// Check for placeholder values to prevent unnecessary fetch errors
if (!supabaseUrl || supabaseUrl.includes('your-project-url') || !supabaseAnonKey || supabaseAnonKey === 'your-anon-key') {
  console.error('Invalid Supabase configuration detected. Check your .env or .env.local files.');
  // Log all available environment variables (but not their values) for debugging
  if (import.meta.env) {
    console.log('Available environment variables:', Object.keys(import.meta.env));
  }
}

// Import the SupabaseClient type for proper typing
import { SupabaseClient } from '@supabase/supabase-js';

// Global storage for Supabase client to ensure we don't recreate it unnecessarily
let _supabaseInstance: SupabaseClient | null = null;

// Function to get or create the Supabase client
export const getSupabaseClient = (): SupabaseClient | null => {
  // If we already have a client instance, return it
  if (_supabaseInstance) {
    return _supabaseInstance;
  }
  
  try {
    console.log('Initializing Supabase client with URL length:', supabaseUrl?.length || 0);
    
    // Create the client with explicit session handling options
    _supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'nimelssa_supabase_auth', // Use a specific key for storage
        storage: {
          getItem: (key) => {
            try {
              const value = localStorage.getItem(key);
              if (!value) return null;
              return value;
            } catch (e) {
              console.error('Error accessing localStorage:', e);
              return null;
            }
          },
          setItem: (key, value) => {
            try {
              localStorage.setItem(key, value);
              // Set a flag to track when auth data was last updated
              localStorage.setItem('nimelssa_auth_updated_at', Date.now().toString());
            } catch (e) {
              console.error('Error writing to localStorage:', e);
            }
          },
          removeItem: (key) => {
            try {
              localStorage.removeItem(key);
            } catch (e) {
              console.error('Error removing from localStorage:', e);
            }
          },
        },
      },
      // Add global error handler
      global: {
        headers: {
          'X-Client-Info': 'nimelssa-voting-app/1.0.0',
        },
        fetch: (url, options) => {
          // Return the fetch promise with additional error handling
          return fetch(url, options)
            .then(response => {
              if (!response.ok && response.status >= 500) {
                // Log server errors
                console.error(`Server error: ${response.status} on ${url}`);
              }
              return response;
            })
            .catch(error => {
              // Trigger auth error event if we get network issues with auth endpoints
              if (url.toString().includes('/auth/')) {
                window.dispatchEvent(new CustomEvent('nimelssa-auth-error'));
              }
              throw error;
            });
        },
      },
    });
    
    // Save working credentials to localStorage for future use if page reloads with missing env vars
    if (typeof localStorage !== 'undefined' && supabaseUrl && supabaseAnonKey) {
      localStorage.setItem('supabase_url', supabaseUrl);
      localStorage.setItem('supabase_key', supabaseAnonKey);
    }
    
    console.log('Supabase client initialized successfully');
    return _supabaseInstance;
  } catch (error) {
    console.error('Error initializing Supabase client:', error);
    return null;
  }
};

// Initialize the client
const supabase = getSupabaseClient();

export { supabase };

export type Position = {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  created_at: string;
};

export type Candidate = {
  id: string;
  position_id: string;
  name: string;
  bio?: string;
  image_url?: string;
  votes: number;
  created_at: string;
};

export type Vote = {
  id: string;
  candidate_id: string;
  vote_count: number;
  amount_paid: number;
  transaction_ref: string;
  created_at: string;
};
