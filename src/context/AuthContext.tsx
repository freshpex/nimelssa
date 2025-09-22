import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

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
  isAdmin: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing session
    const checkUser = async () => {
      try {
        console.log('Checking for existing session...');
        
        // Check if Supabase is properly configured before attempting to get the session
        if (!supabase || !supabase.auth) {
          console.error('Supabase client not properly initialized');
          setUser(null);
          setLoading(false);
          return;
        }
        
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Error getting session:', sessionError);
          setUser(null);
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
              setUser(null);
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
              // Try again with a direct storage access
              const storedUser = localStorage.getItem('nimelssa_user');
              if (storedUser) {
                try {
                  const parsedUser = JSON.parse(storedUser);
                  console.log('Using cached user data:', parsedUser);
                  setUser(parsedUser);
                } catch (e) {
                  console.error('Error parsing stored user:', e);
                  setUser(null);
                }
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
            setUser(null);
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
    };
    
    checkUser();
    
    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event);
        
        if (event === 'SIGNED_IN' && session) {
          try {
            console.log('User signed in, fetching user data...');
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
              setUser(userData as User);
            }
          } catch (err) {
            console.error('Error processing sign-in:', err);
            setUser(null);
          }
        } else if (event === 'SIGNED_OUT') {
          console.log('User signed out');
          setUser(null);
          navigate('/');
        } else if (event === 'TOKEN_REFRESHED') {
          console.log('Auth token refreshed');
          // Re-fetch user data to ensure it's current
          try {
            if (session) {
              const { data: userData, error: userError } = await supabase
                .from('users')
                .select('id, email, role')
                .eq('id', session.user.id)
                .single();
                
              if (!userError && userData) {
                setUser(userData as User);
              }
            }
          } catch (err) {
            console.error('Error refreshing user data after token refresh:', err);
          }
        }
      }
    );
    
    return () => {
      console.log('Cleaning up auth listener');
      authListener?.subscription.unsubscribe();
    };
  }, [navigate]);
    const signIn = async (email: string, password: string) => {
    try {
      console.log('Signing in user:', email);
      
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
    // Sign out from Supabase
    await supabase.auth.signOut();
  };
  
  const isAdmin = user?.role === 'admin';
  
  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, isAdmin }}>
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
