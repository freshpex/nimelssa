import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Position, Candidate, Vote } from '../lib/supabase';
import type { ReactNode } from 'react';
import { timeApiCall } from '../lib/performance';

type VotingContextType = {
  positions: Position[];
  positionsLoading: boolean;
  candidates: Candidate[];
  candidatesLoading: boolean;
  selectedPosition: Position | null;
  selectedCandidate: Candidate | null;
  voteCount: number;
  amountPerVote: number;
  totalAmount: number;
  votes: Vote[];
  votesLoading: boolean;
  connectionState: 'online' | 'offline' | 'reconnecting';
  retryAttempts: number;
  
  // Actions
  fetchPositions: () => Promise<void>;
  fetchCandidates: (positionId?: string) => Promise<void>;
  fetchVotes: () => Promise<void>;
  selectPosition: (position: Position | null) => void;
  selectCandidate: (candidate: Candidate | null) => void;
  setVoteCount: (count: number) => void;
  castVote: (transactionRef: string) => Promise<{ error: any }>;
};

const defaultAmountPerVote = 100; // Default amount in Naira

const VotingContext = createContext<VotingContextType | undefined>(undefined);

export const VotingProvider = ({ children }: { children: ReactNode }) => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [positionsLoading, setPositionsLoading] = useState(true);
  
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidatesLoading, setCandidatesLoading] = useState(true);
  
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [voteCount, setVoteCount] = useState(1);
  const [amountPerVote] = useState(defaultAmountPerVote);
  
  const [votes, setVotes] = useState<Vote[]>([]);
  const [votesLoading, setVotesLoading] = useState(true);
    const totalAmount = voteCount * amountPerVote;
    // Add state to track last fetch time to prevent blinking and improve performance
  const [lastFetchAttempt, setLastFetchAttempt] = useState<number>(0);
  const MIN_FETCH_INTERVAL = 3000; // Minimum 3 seconds between fetch attempts
  
  // Add connection state tracking for better error handling
  const [connectionState, setConnectionState] = useState<'online' | 'offline' | 'reconnecting'>('online');
  const [retryAttempts, setRetryAttempts] = useState(0);
  const MAX_RETRY_ATTEMPTS = 3;

  // Track in-flight candidate fetch to cancel stale requests and avoid races
  const candidatesAbortRef = useRef<AbortController | null>(null);
  const lastCandidatesFetchAtRef = useRef<number>(0);
  const lastCandidatesForPositionRef = useRef<string | null>(null);
  
  const fetchPositions = async () => {
    // Prevent rapid re-fetches which cause blinking UI and high load
    const now = Date.now();
    if (now - lastFetchAttempt < MIN_FETCH_INTERVAL) {
      console.log('Skipping fetch, too soon since last attempt');
      return;
    }
    
    setLastFetchAttempt(now);
    setPositionsLoading(true);
    
    // Check network connectivity
    if (!navigator.onLine) {
      setConnectionState('offline');
      setPositionsLoading(false);
      // Set empty array for offline mode
      setPositions([]);
      return;
    }

    let currentRetry = 0;
    const fetchWithRetry = async (): Promise<void> => {
      try {
        setConnectionState('online');
        
        // Check if we have valid environment variables
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        if (!supabaseUrl || supabaseUrl.includes('your-project-url') || 
            !supabaseAnonKey || supabaseAnonKey === 'your-anon-key') {
          throw new Error('Invalid Supabase configuration');
        }

        // Add timeout to prevent hanging requests and track performance
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        const stopTiming = timeApiCall('fetch_positions');

        try {
          if (!supabase) throw new Error('Supabase client is not initialized');
          const { data, error } = await supabase
            .from('positions')
            .select('*')
            .order('title', { ascending: true })
            .abortSignal(controller.signal);
            
          clearTimeout(timeoutId);
          stopTiming();
          
          if (error) {
            console.error('Supabase error fetching positions:', error);
            throw error;
          } else {
            setPositions(data || []);
            setRetryAttempts(0); // Reset retry count on success
          }
        } catch (fetchError) {
          clearTimeout(timeoutId);
          stopTiming();
          throw fetchError;
        }
      } catch (error) {
        console.error(`Error fetching positions (attempt ${currentRetry + 1}):`, error);
        
        if (currentRetry < MAX_RETRY_ATTEMPTS) {
          currentRetry++;
          setRetryAttempts(currentRetry);
          setConnectionState('reconnecting');
          
          // Exponential backoff: 1s, 2s, 4s
          const delay = Math.min(Math.pow(2, currentRetry - 1) * 1000, 5000);
          console.log(`Retrying in ${delay}ms... (${currentRetry}/${MAX_RETRY_ATTEMPTS})`);
          
          await new Promise(resolve => setTimeout(resolve, delay));
          return fetchWithRetry();
        } else {
          setConnectionState('offline');
          // Set empty array instead of mock data
          setPositions([]);
          console.error('Failed to fetch positions after maximum retries');
        }
      }
    };

    try {
      await fetchWithRetry();
    } finally {
      setPositionsLoading(false);
    }
  };
  
  const fetchCandidates = async (positionId?: string) => {
    // Debounce rapid re-fetches for same position to reduce flicker
    const now = Date.now();
    const MIN_CANDIDATES_FETCH_INTERVAL = 1500;
    if (
      lastCandidatesForPositionRef.current === (positionId || null) &&
      now - lastCandidatesFetchAtRef.current < MIN_CANDIDATES_FETCH_INTERVAL
    ) {
      return;
    }

    setCandidatesLoading(true);

    // Check network connectivity first
    if (!navigator.onLine) {
      setCandidatesLoading(false);
      setConnectionState('offline');
      // keep existing candidates to avoid UI blink
      return;
    }

    // Check for invalid Supabase configuration
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (
      !supabaseUrl || supabaseUrl.includes('your-project-url') ||
      !supabaseAnonKey || supabaseAnonKey === 'your-anon-key'
    ) {
      setCandidatesLoading(false);
      setConnectionState('offline');
      console.error('Invalid Supabase configuration');
      return;
    }

    // Cancel previous in-flight request for candidates
    if (candidatesAbortRef.current) {
      candidatesAbortRef.current.abort();
    }
    const controller = new AbortController();
    candidatesAbortRef.current = controller;

    try {
      if (!supabase) throw new Error('Supabase client is not initialized');
      setConnectionState('online');

      let query = supabase.from('candidates').select('*');
      if (positionId) {
        query = query.eq('position_id', positionId);
      }

      // Allow longer server time under load; rely on manual abort for new requests
      const { data, error } = await query
        .order('name', { ascending: true })
        .abortSignal(controller.signal);

      if (error) {
        console.error('Supabase error fetching candidates:', error);
        throw error;
      }

      setCandidates(data || []);
      lastCandidatesForPositionRef.current = positionId || null;
      lastCandidatesFetchAtRef.current = Date.now();
    } catch (error: any) {
      // Ignore aborts triggered by us (navigating or selecting another position)
      if (error?.name === 'AbortError') {
        // Don't flip connection state on controlled aborts
        return;
      }
      console.error('Error fetching candidates:', error);
      // keep existing candidates; only flag reconnecting if network online
      setConnectionState(navigator.onLine ? 'reconnecting' : 'offline');
    } finally {
      // Only clear controller if it's the same one (avoid race on quick re-entries)
      if (candidatesAbortRef.current === controller) {
        candidatesAbortRef.current = null;
      }
      setCandidatesLoading(false);
    }
  };
    const fetchVotes = async () => {
    setVotesLoading(true);
    try {
      if (!supabase) throw new Error('Supabase client is not initialized');
      // Check environment variables
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl || supabaseUrl.includes('your-project-url')) {
        throw new Error('Invalid Supabase configuration');
      }
      
      const { data, error } = await supabase
        .from('votes')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Error fetching votes:', error);
      } else {
        setVotes(data || []);
      }
    } catch (error) {
      console.error('Error fetching votes:', error);
      // Set empty array instead of mock data
      setVotes([]);
    } finally {
      setVotesLoading(false);
    }
  };
  
  const selectPosition = (position: Position | null) => {
    setSelectedPosition(position);
    setSelectedCandidate(null);
    if (position) {
      fetchCandidates(position.id);
    }
  };
  
  const selectCandidate = (candidate: Candidate | null) => {
    setSelectedCandidate(candidate);
  };
  
  const castVote = async (transactionRef: string) => {
    if (!selectedCandidate || voteCount <= 0) {
      return { error: 'Invalid vote data' };
    }
    
  try {
      if (!supabase) throw new Error('Supabase client is not initialized');
      // Check environment variables
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl || supabaseUrl.includes('your-project-url')) {
        throw new Error('Invalid Supabase configuration');
      }
      
      // 1. Record the vote
      const { error: voteError } = await supabase.from('votes').insert({
        candidate_id: selectedCandidate.id,
        vote_count: voteCount,
        amount_paid: totalAmount,
        transaction_ref: transactionRef,
      });
      
      if (voteError) {
        console.error('Error recording vote:', voteError);
        return { error: voteError };
      }
      
      // 2. Update the candidate's vote count
      const { error: updateError } = await supabase.rpc('increment_candidate_votes', {
        candidate_id_param: selectedCandidate.id,
        vote_count_param: voteCount
      });
      
      if (updateError) {
        console.error('Error updating candidate votes:', updateError);
        return { error: updateError };
      }
      
      // 3. Reset the selection and refresh candidates
      setVoteCount(1);
      setSelectedCandidate(null);
      
      if (selectedPosition) {
        await fetchCandidates(selectedPosition.id);
      }
      
      return { error: null };
    } catch (error) {
      console.error('Error casting vote:', error);
      return { error };
    }
  };
    // Initial data fetch
  useEffect(() => {
    // Only fetch on initial load and when environment variables are properly set
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (supabaseUrl && !supabaseUrl.includes('your-project-url') && 
        supabaseAnonKey && supabaseAnonKey !== 'your-anon-key') {
      fetchPositions();
      fetchVotes();
    } else {
      console.warn('Skipping initial data fetch due to invalid Supabase configuration');
      // Set mock data instead of triggering API calls that will fail
      setPositions([
        { id: '1', title: 'President', description: 'NIMELSSA President', created_at: new Date().toISOString() },
        { id: '2', title: 'Vice President', description: 'NIMELSSA Vice President', created_at: new Date().toISOString() },
        { id: '3', title: 'General Secretary', description: 'NIMELSSA General Secretary', created_at: new Date().toISOString() }
      ]);
      setPositionsLoading(false);
    }
  }, []);

  // Monitor online/offline to improve recovery
  useEffect(() => {
    const onOnline = () => {
      console.log('Network connection restored, refreshing data...');
      setConnectionState('online');
      
      // Delay the refetch slightly to ensure the connection is stable
      setTimeout(() => {
        // Opportunistically refresh lightweight data
        fetchPositions();
        if (selectedPosition) {
          fetchCandidates(selectedPosition.id);
        }
        fetchVotes();
      }, 500);
    };
    
    const onOffline = () => {
      console.log('Network connection lost');
      setConnectionState('offline');
    };
    
    // Set up visibility change handler to refresh data when tab becomes visible again
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('Tab became visible, checking data freshness...');
        const now = Date.now();
        // Only refresh if it's been more than 30 seconds since the last fetch
        if (now - lastFetchAttempt > 30000) {
          fetchPositions();
          if (selectedPosition) {
            fetchCandidates(selectedPosition.id);
          }
        }
      }
    };
    
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisibilityChange);
    
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      
      // Abort any in-flight candidate request on unmount
      if (candidatesAbortRef.current) {
        candidatesAbortRef.current.abort();
        candidatesAbortRef.current = null;
      }
    };
  }, [selectedPosition, lastFetchAttempt]);
  
  return (
    <VotingContext.Provider value={{
      positions,
      positionsLoading,
      candidates,
      candidatesLoading,
      selectedPosition,
      selectedCandidate,
      voteCount,
      amountPerVote,
      totalAmount,
      votes,
      votesLoading,
      connectionState,
      retryAttempts,
      fetchPositions,
      fetchCandidates,
      fetchVotes,
      selectPosition,
      selectCandidate,
      setVoteCount,
      castVote
    }}>
      {children}
    </VotingContext.Provider>
  );
};

export const useVoting = () => {
  const context = useContext(VotingContext);
  if (context === undefined) {
    throw new Error('useVoting must be used within a VotingProvider');
  }
  return context;
};
