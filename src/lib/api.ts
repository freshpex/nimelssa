import { supabase } from './supabase';
import type { Position, Candidate } from './supabase';

// Cache for frequently accessed data to reduce database load
const cache = new Map<string, { data: any, timestamp: number }>();
const CACHE_DURATION = 30000; // 30 seconds

/**
 * Simple cache helper
 */
function getCachedData<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data as T;
  }
  return null;
}

function setCachedData(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/**
 * Fetch positions from the database with caching
 * @returns {Promise<{data: Position[] | null, error: Error | null}>}
 */
export async function fetchPositions() {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    // Check cache first
    const cachedPositions = getCachedData<Position[]>('positions');
    if (cachedPositions) {
      return { data: cachedPositions, error: null };
    }

    const { data, error } = await supabase
      .from('positions')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (error) {
      throw error;
    }
    
    // Cache the result
    if (data) {
      setCachedData('positions', data);
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching positions:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Fetch candidates with their position data with caching
 * @returns {Promise<{data: any[] | null, error: Error | null}>}
 */
export async function fetchCandidatesWithPositions() {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    // Check cache first
    const cachedCandidates = getCachedData<any[]>('candidates_with_positions');
    if (cachedCandidates) {
      return { data: cachedCandidates, error: null };
    }

    const { data, error } = await supabase
      .from('candidates')
      .select(`
        *,
        positions:position_id (
          id,
          title,
          description
        )
      `)
      .order('created_at', { ascending: false });
      
    if (error) {
      throw error;
    }
    
    // Cache the result
    if (data) {
      setCachedData('candidates_with_positions', data);
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching candidates with positions:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Fetch votes with candidate and position details
 * @returns {Promise<{data: any[] | null, error: Error | null}>}
 */
export async function fetchVotesWithDetails() {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('votes')
      .select(`
        *,
        candidates:candidate_id (
          id,
          name,
          position_id,
          positions:position_id (
            id,
            title
          )
        )
      `)
      .order('created_at', { ascending: false });
      
    if (error) {
      throw error;
    }
    
    // Format the data to be more user-friendly
    const formattedData = data.map(vote => ({
      id: vote.id,
      candidate: vote.candidates.name,
      position: vote.candidates.positions.title,
      votes: vote.vote_count,
      amount: vote.amount_paid,
      transactionRef: vote.transaction_ref,
      date: new Date(vote.created_at).toLocaleString(),
      candidateId: vote.candidate_id,
      positionId: vote.candidates.position_id
    }));
    
    return { data: formattedData, error: null };
  } catch (error) {
    console.error('Error fetching votes with details:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Get admin dashboard statistics
 * @returns {Promise<{data: any | null, error: Error | null}>}
 */
export async function getAdminStats() {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    // Fetch counts from different tables
    const [positionsResponse, candidatesResponse, votesResponse] = await Promise.all([
      supabase.from('positions').select('id', { count: 'exact' }),
      supabase.from('candidates').select('id', { count: 'exact' }),
      supabase.from('votes').select('vote_count, amount_paid')
    ]);
    
    // Check for errors
    if (positionsResponse.error) throw positionsResponse.error;
    if (candidatesResponse.error) throw candidatesResponse.error;
    if (votesResponse.error) throw votesResponse.error;
    
    // Calculate total votes and revenue
    let totalVotes = 0;
    let totalRevenue = 0;
    
    if (votesResponse.data && votesResponse.data.length > 0) {
      votesResponse.data.forEach(vote => {
        totalVotes += vote.vote_count || 0;
        totalRevenue += Number(vote.amount_paid) || 0;
      });
    }
    
    const stats = {
      positionCount: positionsResponse.count || 0,
      candidateCount: candidatesResponse.count || 0,
      totalVotes,
      totalRevenue
    };
    
    return { data: stats, error: null };
  } catch (error) {
    console.error('Error getting admin stats:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Get application settings
 * @returns {Promise<{data: any | null, error: Error | null}>}
 */
export async function getSettings() {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .limit(1)
      .single();
      
    if (error) {
      throw error;
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching settings:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Create a new position
 * @param {Omit<Position, 'id' | 'created_at'>} position
 * @returns {Promise<{data: Position | null, error: Error | null}>}
 */
export async function createPosition(position: Omit<Position, 'id' | 'created_at'>) {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('positions')
      .insert(position)
      .select()
      .single();
      
    if (error) {
      throw error;
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Error creating position:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Update an existing position
 * @param {string} id Position ID
 * @param {Partial<Position>} updates Position updates
 * @returns {Promise<{data: Position | null, error: Error | null}>}
 */
export async function updatePosition(id: string, updates: Partial<Position>) {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('positions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
      
    if (error) {
      throw error;
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Error updating position:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Delete a position
 * @param {string} id Position ID
 * @returns {Promise<{success: boolean, error: Error | null}>}
 */
export async function deletePosition(id: string) {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { error } = await supabase
      .from('positions')
      .delete()
      .eq('id', id);
      
    if (error) {
      throw error;
    }
    
    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting position:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Create a new candidate with optimistic cache invalidation
 * @param {Omit<Candidate, 'id' | 'created_at' | 'votes'>} candidate
 * @returns {Promise<{data: Candidate | null, error: Error | null}>}
 */
export async function createCandidate(candidate: Omit<Candidate, 'id' | 'created_at' | 'votes'>) {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { data, error } = await supabase
      .from('candidates')
      .insert({ ...candidate, votes: 0 })
      .select()
      .single();
      
    if (error) {
      throw error;
    }
    
    // Invalidate cache to force refresh
    cache.delete('candidates_with_positions');
    
    return { data, error: null };
  } catch (error) {
    console.error('Error creating candidate:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Update an existing candidate with cache invalidation
 * @param {string} id Candidate ID
 * @param {Partial<Candidate>} updates Candidate updates
 * @returns {Promise<{data: Candidate | null, error: Error | null}>}
 */
export async function updateCandidate(id: string, updates: Partial<Candidate>) {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    console.log('Updating candidate:', id, updates);
    
    // Perform the update
    const { data, error } = await supabase
      .from('candidates')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
      
    if (error) {
      console.error('Supabase error updating candidate:', error);
      throw error;
    }
    
    // Invalidate ALL caches to ensure fresh data
    cache.clear();
    
    // If position_id was updated, we need to fetch the position title
    if (updates.position_id && data) {
      // Get the position title for the updated candidate
      const { data: positionData } = await supabase
        .from('positions')
        .select('title')
        .eq('id', updates.position_id)
        .single();
        
      if (positionData) {
        // Return enhanced data with position title
        return { 
          data: {
            ...data,
            positions: { title: positionData.title }
          }, 
          error: null 
        };
      }
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Error updating candidate:', error);
    return { data: null, error: error as Error };
  }
}

/**
 * Delete a candidate
 * @param {string} id Candidate ID
 * @returns {Promise<{success: boolean, error: Error | null}>}
 */
export async function deleteCandidate(id: string) {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    const { error } = await supabase
      .from('candidates')
      .delete()
      .eq('id', id);
      
    if (error) {
      throw error;
    }
    
    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting candidate:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Update application settings
 * @param {Object} settings Settings to update
 * @returns {Promise<{data: any | null, error: Error | null}>}
 */
export async function updateSettings(settings: {
  vote_price?: number;
  enable_voting?: boolean;
  show_results?: boolean;
}) {
  try {
    if (!supabase) throw new Error('Supabase client is not initialized');
    // Get the current settings ID first
    const { data: currentSettings, error: fetchError } = await supabase
      .from('settings')
      .select('id')
      .limit(1)
      .single();
      
    if (fetchError) {
      throw fetchError;
    }
    
    const { data, error } = await supabase
      .from('settings')
      .update({
        ...settings,
        updated_at: new Date().toISOString()
      })
      .eq('id', currentSettings.id)
      .select()
      .single();
      
    if (error) {
      throw error;
    }
    
    return { data, error: null };
  } catch (error) {
    console.error('Error updating settings:', error);
    return { data: null, error: error as Error };
  }
}