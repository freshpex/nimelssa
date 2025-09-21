import { supabase } from './supabase';
import type { Position, Candidate, Vote } from './supabase';

/**
 * Fetch all positions
 */
export async function fetchPositions() {
  try {
    const { data, error } = await supabase
      .from('positions')
      .select('*')
      .order('title', { ascending: true });
      
    if (error) {
      console.error('Error fetching positions:', error);
      return { data: null, error };
    }
    
    return { data: data as Position[], error: null };
  } catch (error) {
    console.error('Unexpected error fetching positions:', error);
    return { data: null, error };
  }
}

/**
 * Fetch a specific position by ID
 */
export async function fetchPositionById(id: string) {
  try {
    const { data, error } = await supabase
      .from('positions')
      .select('*')
      .eq('id', id)
      .single();
      
    if (error) {
      console.error(`Error fetching position ${id}:`, error);
      return { data: null, error };
    }
    
    return { data: data as Position, error: null };
  } catch (error) {
    console.error(`Unexpected error fetching position ${id}:`, error);
    return { data: null, error };
  }
}

/**
 * Create a new position
 */
export async function createPosition(position: Omit<Position, 'id' | 'created_at'>) {
  try {
    const { data, error } = await supabase
      .from('positions')
      .insert(position)
      .select()
      .single();
      
    if (error) {
      console.error('Error creating position:', error);
      return { data: null, error };
    }
    
    return { data: data as Position, error: null };
  } catch (error) {
    console.error('Unexpected error creating position:', error);
    return { data: null, error };
  }
}

/**
 * Update an existing position
 */
export async function updatePosition(id: string, updates: Partial<Position>) {
  try {
    const { data, error } = await supabase
      .from('positions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
      
    if (error) {
      console.error(`Error updating position ${id}:`, error);
      return { data: null, error };
    }
    
    return { data: data as Position, error: null };
  } catch (error) {
    console.error(`Unexpected error updating position ${id}:`, error);
    return { data: null, error };
  }
}

/**
 * Delete a position
 */
export async function deletePosition(id: string) {
  try {
    const { error } = await supabase
      .from('positions')
      .delete()
      .eq('id', id);
      
    if (error) {
      console.error(`Error deleting position ${id}:`, error);
      return { error };
    }
    
    return { error: null };
  } catch (error) {
    console.error(`Unexpected error deleting position ${id}:`, error);
    return { error };
  }
}

/**
 * Fetch candidates, optionally filtered by position
 */
export async function fetchCandidates(positionId?: string) {
  try {
    let query = supabase.from('candidates').select('*');
    
    if (positionId) {
      query = query.eq('position_id', positionId);
    }
    
    const { data, error } = await query.order('name', { ascending: true });
    
    if (error) {
      console.error('Error fetching candidates:', error);
      return { data: null, error };
    }
    
    return { data: data as Candidate[], error: null };
  } catch (error) {
    console.error('Unexpected error fetching candidates:', error);
    return { data: null, error };
  }
}

/**
 * Create a new candidate
 */
export async function createCandidate(candidate: Omit<Candidate, 'id' | 'votes' | 'created_at'>) {
  try {
    const { data, error } = await supabase
      .from('candidates')
      .insert({ ...candidate, votes: 0 })
      .select()
      .single();
      
    if (error) {
      console.error('Error creating candidate:', error);
      return { data: null, error };
    }
    
    return { data: data as Candidate, error: null };
  } catch (error) {
    console.error('Unexpected error creating candidate:', error);
    return { data: null, error };
  }
}

/**
 * Update an existing candidate
 */
export async function updateCandidate(id: string, updates: Partial<Candidate>) {
  try {
    const { data, error } = await supabase
      .from('candidates')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
      
    if (error) {
      console.error(`Error updating candidate ${id}:`, error);
      return { data: null, error };
    }
    
    return { data: data as Candidate, error: null };
  } catch (error) {
    console.error(`Unexpected error updating candidate ${id}:`, error);
    return { data: null, error };
  }
}

/**
 * Delete a candidate
 */
export async function deleteCandidate(id: string) {
  try {
    const { error } = await supabase
      .from('candidates')
      .delete()
      .eq('id', id);
      
    if (error) {
      console.error(`Error deleting candidate ${id}:`, error);
      return { error };
    }
    
    return { error: null };
  } catch (error) {
    console.error(`Unexpected error deleting candidate ${id}:`, error);
    return { error };
  }
}

/**
 * Fetch votes, optionally with pagination
 */
export async function fetchVotes(page = 0, limit = 20) {
  try {
    const from = page * limit;
    const to = from + limit - 1;
    
    const { data, error, count } = await supabase
      .from('votes')
      .select('*, candidates(name, position_id)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);
      
    if (error) {
      console.error('Error fetching votes:', error);
      return { data: null, error, count: 0 };
    }
    
    return { 
      data: data as (Vote & { candidates: { name: string, position_id: string } })[], 
      error: null, 
      count: count || 0 
    };
  } catch (error) {
    console.error('Unexpected error fetching votes:', error);
    return { data: null, error, count: 0 };
  }
}

/**
 * Cast a vote for a candidate
 */
export async function castVote(candidateId: string, voteCount: number, amountPaid: number, transactionRef: string) {
  try {
    // 1. Record the vote
    const { error: voteError } = await supabase.from('votes').insert({
      candidate_id: candidateId,
      vote_count: voteCount,
      amount_paid: amountPaid,
      transaction_ref: transactionRef,
    });
    
    if (voteError) {
      console.error('Error recording vote:', voteError);
      return { error: voteError };
    }
    
    // 2. Update the candidate's vote count
    const { error: updateError } = await supabase.rpc('increment_candidate_votes', {
      candidate_id_param: candidateId,
      vote_count_param: voteCount
    });
    
    if (updateError) {
      console.error('Error updating candidate votes:', updateError);
      return { error: updateError };
    }
    
    return { error: null };
  } catch (error) {
    console.error('Unexpected error casting vote:', error);
    return { error };
  }
}

/**
 * Fetch application settings
 */
export async function fetchSettings() {
  try {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .limit(1)
      .single();
      
    if (error) {
      console.error('Error fetching settings:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Unexpected error fetching settings:', error);
    return { data: null, error };
  }
}

/**
 * Update application settings
 */
export async function updateSettings(id: string, updates: { vote_price?: number, enable_voting?: boolean, show_results?: boolean }) {
  try {
    const { data, error } = await supabase
      .from('settings')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
      
    if (error) {
      console.error('Error updating settings:', error);
      return { data: null, error };
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Unexpected error updating settings:', error);
    return { data: null, error };
  }
}
