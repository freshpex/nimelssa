import { createClient } from '@supabase/supabase-js';

// Get Supabase URL and key from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check for placeholder values to prevent unnecessary fetch errors
if (!supabaseUrl || supabaseUrl.includes('your-project-url') || !supabaseAnonKey || supabaseAnonKey === 'your-anon-key') {
  console.warn('Invalid Supabase configuration detected. Check your .env or .env.local files.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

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
