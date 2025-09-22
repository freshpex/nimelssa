import { createContext, useContext, useEffect, useState } from 'react';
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
      // Provide fallback data for offline mode
      setPositions([
        { id: '1', title: 'President', description: 'NIMELSSA President', created_at: new Date().toISOString() },
        { id: '2', title: 'Vice President', description: 'NIMELSSA Vice President', created_at: new Date().toISOString() },
        { id: '3', title: 'General Secretary', description: 'NIMELSSA General Secretary', created_at: new Date().toISOString() },
      ]);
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
          // Use mock data when all retries failed
          const mockPositions = [
            { id: '1', title: 'President', description: 'NIMELSSA President', created_at: new Date().toISOString() },
            { id: '2', title: 'Vice President', description: 'NIMELSSA Vice President', created_at: new Date().toISOString() },
            { id: '3', title: 'General Secretary', description: 'NIMELSSA General Secretary', created_at: new Date().toISOString() },
          ];
          
          setPositions(mockPositions);
          if (import.meta.env.DEV) {
            console.log('Using mock position data due to connection issues');
          } else {
            console.error('Production: Using fallback data after max retries');
          }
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
    setCandidatesLoading(true);
    
    // Check network connectivity first
    if (!navigator.onLine) {
      setCandidatesLoading(false);
      // Provide mock candidates for offline mode
      const mockCandidates = [
        { id: '1', name: 'John Doe', position_id: positionId || '1', votes: 10, created_at: new Date().toISOString() },
        { id: '2', name: 'Jane Smith', position_id: positionId || '1', votes: 15, created_at: new Date().toISOString() },
      ];
      setCandidates(mockCandidates);
      return;
    }

    let currentRetry = 0;
    const fetchWithRetry = async (): Promise<void> => {
      try {
        // Check environment variables
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        if (!supabaseUrl || supabaseUrl.includes('your-project-url')) {
          throw new Error('Invalid Supabase configuration');
        }
        
        let query = supabase.from('candidates').select('*');
        
        if (positionId) {
          query = query.eq('position_id', positionId);
        }
        
        // Add timeout to prevent hanging requests
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

        try {
          const { data, error } = await query
            .order('name', { ascending: true })
            .abortSignal(controller.signal);
          
          clearTimeout(timeoutId);
          
          if (error) {
            console.error('Supabase error fetching candidates:', error);
            throw error;
          } else {
            setCandidates(data || []);
          }
        } catch (fetchError) {
          clearTimeout(timeoutId);
          throw fetchError;
        }
      } catch (error) {
        console.error(`Error fetching candidates (attempt ${currentRetry + 1}):`, error);
        
        if (currentRetry < MAX_RETRY_ATTEMPTS) {
          currentRetry++;
          
          // Exponential backoff
          const delay = Math.min(Math.pow(2, currentRetry - 1) * 1000, 4000);
          console.log(`Retrying candidates fetch in ${delay}ms... (${currentRetry}/${MAX_RETRY_ATTEMPTS})`);
          
          await new Promise(resolve => setTimeout(resolve, delay));
          return fetchWithRetry();
        } else {
          // Provide mock data for offline/error scenarios after max retries
          const mockCandidates = [
            { id: '1', name: 'John Doe', position_id: positionId || '1', votes: 10, created_at: new Date().toISOString() },
            { id: '2', name: 'Jane Smith', position_id: positionId || '1', votes: 15, created_at: new Date().toISOString() },
          ];
          setCandidates(mockCandidates);
          if (import.meta.env.DEV) {
            console.log('Using mock candidate data due to connection issues');
          } else {
            console.error('Production: Using fallback candidate data after max retries');
          }
        }
      }
    };

    try {
      await fetchWithRetry();
    } finally {
      setCandidatesLoading(false);
    }
  };
    const fetchVotes = async () => {
    setVotesLoading(true);
    try {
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
      // Use mock votes data if needed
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
