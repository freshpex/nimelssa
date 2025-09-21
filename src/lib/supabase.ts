import { createClient } from '@supabase/supabase-js';

// Replace these with your actual Supabase URL and anon key
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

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
