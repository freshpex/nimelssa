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

let supabase;

try {
  console.log('Initializing Supabase client with URL length:', supabaseUrl?.length || 0);
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true, // Enable session persistence
      autoRefreshToken: true, // Enable automatic token refresh
      detectSessionInUrl: true, // Look for tokens in URL for OAuth login
    },
  });
  
  // Save working credentials to localStorage for future use if page reloads with missing env vars
  if (typeof localStorage !== 'undefined' && supabaseUrl && supabaseAnonKey) {
    localStorage.setItem('supabase_url', supabaseUrl);
    localStorage.setItem('supabase_key', supabaseAnonKey);
  }
  
  console.log('Supabase client initialized successfully');
} catch (error) {
  console.error('Error initializing Supabase client:', error);
  supabase = null;
}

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
