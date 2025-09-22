import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

// Add a timestamp to localStorage whenever auth is checked
const updateAuthTimestamp = () => {
  try {
    localStorage.setItem('nimelssa_auth_checked_at', Date.now().toString());
  } catch (e) {
    console.error('Error updating auth timestamp:', e);
  }
};

type User = {
  id: string;
  email?: string;
  role: 'admin' | 'user';
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  isAdmin: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Define checkUser with useCallback to avoid recreation on each render
  const checkUser = useCallback(async () => {
    try {
      console.log('Checking for existing session...');
      updateAuthTimestamp();
      
      // First check if we have cached user data
      const storedUser = localStorage.getItem('nimelssa_user');
      const cachedUser = storedUser ? JSON.parse(storedUser) : null;
      
      // Check if Supabase is properly configured
      if (!supabase || !supabase.auth) {
        console.error('Supabase client not properly initialized');
        // Fall back to cached user if available
        if (cachedUser) {
          console.log('Using cached user data due to Supabase initialization failure');
          setUser(cachedUser);
        } else {
          setUser(null);
        }
        setLoading(false);
        return;
      }
      
      // Get the current session from Supabase
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Error getting session:', sessionError);
        // Fall back to cached user if available
        if (cachedUser) {
          console.log('Using cached user data due to session error');
          setUser(cachedUser);
        } else {
          setUser(null);
        }
        setLoading(false);
        return;
      }
      
      if (session && session.user) {
        console.log('Found existing session, fetching user data...', session.user.id);
        try {
          // First verify the session is valid
          const { data: authUser, error: authError } = await supabase.auth.getUser();
          
          if (authError || !authUser) {
            console.error('Error verifying auth user:', authError);
            // Check if we have a cached user that matches this session
            if (cachedUser && cachedUser.id === session.user.id) {
              console.log('Using cached user data due to auth verification error');
              setUser(cachedUser);
            } else {
              setUser(null);
            }
            setLoading(false);
            return;
          }
          
          // Now fetch the user data with role information
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('id, email, role')
            .eq('id', session.user.id)
            .single();
          
          if (userError) {
            console.error('Error fetching user data:', userError);
            // Use cached data if it exists and matches current session
            if (cachedUser && cachedUser.id === session.user.id) {
              console.log('Using cached user data due to fetch error');
              setUser(cachedUser);
            } else {
              setUser(null);
            }
          } else if (!userData) {
            console.warn('No user data found for session user');
            setUser(null);
          } else {
            console.log('User authenticated:', userData.role);
            // Save the user data to localStorage for persistence
            localStorage.setItem('nimelssa_user', JSON.stringify(userData));
            setUser(userData as User);
          }
        } catch (fetchError) {
          console.error('Error in user data fetch:', fetchError);
          // Fall back to cached user as last resort
          if (cachedUser && cachedUser.id === session.user.id) {
            console.log('Using cached user data after fetch error');
            setUser(cachedUser);
          } else {
            setUser(null);
          }
        }
      } else {
        console.log('No active session found');
        // Clear any stored user data
        localStorage.removeItem('nimelssa_user');
        setUser(null);
      }
    } catch (err) {
      console.error('Unexpected error in session check:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    checkUser();
    
    // Listen for auth state changes
    let authListener: { subscription: { unsubscribe: () => void } } = { 
      subscription: { unsubscribe: () => {} } 
    };
    
    if (supabase?.auth) {
      // Create auth state change listener
      const { data: listenerData } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('Auth state changed:', event);
          updateAuthTimestamp();
          
          if (event === 'SIGNED_IN' && session) {
            try {
              console.log('User signed in, fetching user data...');
              
              if (!supabase) {
                console.error('Supabase client not available for fetching user data');
                return;
              }
              
              const { data: userData, error: userError } = await supabase
                .from('users')
                .select('id, email, role')
                .eq('id', session.user.id)
                .single();
              
              if (userError) {
                console.error('Error fetching user data after sign-in:', userError);
                setUser(null);
              } else if (!userData) {
                console.warn('No user data found after sign-in');
                setUser(null);
              } else {
                console.log('User data loaded after sign-in:', userData.role);
                // Store in localStorage for persistence
                localStorage.setItem('nimelssa_user', JSON.stringify(userData));
                setUser(userData as User);
              }
            } catch (err) {
              console.error('Error processing sign-in:', err);
              setUser(null);
            }
          } else if (event === 'SIGNED_OUT') {
            console.log('User signed out');
            localStorage.removeItem('nimelssa_user');
            setUser(null);
            navigate('/');
          } else if (event === 'TOKEN_REFRESHED') {
            console.log('Auth token refreshed');
            // Re-fetch user data to ensure it's current
            try {
              if (session && supabase) {
                const { data: userData, error: userError } = await supabase
                  .from('users')
                  .select('id, email, role')
                  .eq('id', session.user.id)
                  .single();
                  
                if (!userError && userData) {
                  localStorage.setItem('nimelssa_user', JSON.stringify(userData));
                  setUser(userData as User);
                }
              }
            } catch (err) {
              console.error('Error refreshing user data after token refresh:', err);
            }
          }
        }
      );
      
      // Assign the listener subscription for cleanup
      authListener = {
        subscription: listenerData.subscription
      };
    } else {
      console.error('Unable to set up auth listener - Supabase client not available');
    }
    
    // Set up refreshTimer to periodically verify session while app is running
    const refreshTimer = setInterval(() => {
      if (user) {
        checkUser();
      }
    }, 5 * 60 * 1000); // Check every 5 minutes
    
    // Set up storage event listener to sync auth across tabs
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'nimelssa_supabase_auth' || 
          event.key === 'nimelssa_user' || 
          event.key === 'nimelssa_auth_checked_at') {
        console.log('Auth storage changed, refreshing session state');
        checkUser();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      console.log('Cleaning up auth listener');
      clearInterval(refreshTimer);
      window.removeEventListener('storage', handleStorageChange);
      authListener?.subscription.unsubscribe();
    };
  }, [navigate, checkUser]);
    
  const signIn = async (email: string, password: string) => {
    try {
      console.log('Signing in user:', email);
      
      if (!supabase) {
        console.error('Supabase client not available for sign in');
        return { error: new Error('Authentication service unavailable') };
      }
      
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      });
      
      if (authError) {
        console.error('Auth error during sign-in:', authError);
        return { error: authError };
      }
      
      if (authData.user) {
        console.log('Auth successful, fetching user profile data...');
        
        // Fetch the user data including role
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('id, email, role')
          .eq('id', authData.user.id)
          .single();
          
        if (userError) {
          console.error('Error fetching user data after login:', userError);
          return { error: userError };
        }
        
        if (!userData) {
          console.error('No user data found after login');
          return { error: new Error('User data not found') };
        }
        
        console.log('Login successful, user role:', userData.role);
        
        // Cache the user data to localStorage for persistence
        localStorage.setItem('nimelssa_user', JSON.stringify(userData));
        updateAuthTimestamp();
        
        // Update the user state
        setUser(userData as User);
        return { error: null };
      }
      
      console.error('No user returned from sign-in');
      return { error: new Error('No user returned from sign-in') };
    } catch (error) {
      console.error('Unexpected error during sign-in:', error);
      return { error };
    }
  };
  
  const signOut = async () => {
    console.log('Signing out user');
    // Clear local storage cache
    localStorage.removeItem('nimelssa_user');
    updateAuthTimestamp();
    
    try {
      // Sign out from Supabase
      if (supabase) {
        await supabase.auth.signOut();
      } else {
        console.error('Supabase client not available for sign out');
      }
      setUser(null);
    } catch (error) {
      console.error('Error during sign out:', error);
    }
  };
  
  // Function to manually refresh the session
  const refreshSession = async () => {
    console.log('Manually refreshing auth session');
    setLoading(true);
    
    try {
      if (!supabase) {
        throw new Error('Supabase client not available');
      }
      
      // Force refresh the session with the server
      const { data: { session }, error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error('Error refreshing session:', error);
        throw error;
      }
      
      if (!session) {
        console.warn('No session after refresh');
        setUser(null);
        return;
      }
      
      // We have a valid session, now get the user profile data
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, email, role')
        .eq('id', session.user.id)
        .single();
        
      if (userError) {
        console.error('Error fetching user data after refresh:', userError);
        throw userError;
      }
      
      if (!userData) {
        console.warn('No user data found after refresh');
        setUser(null);
        return;
      }
      
      console.log('Session refresh successful, user:', userData.role);
      localStorage.setItem('nimelssa_user', JSON.stringify(userData));
      updateAuthTimestamp();
      setUser(userData as User);
    } catch (error) {
      console.error('Session refresh failed:', error);
      // Clear local data as it might be invalid
      localStorage.removeItem('nimelssa_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };
  
  const isAdmin = user?.role === 'admin';
  
  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, refreshSession, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
