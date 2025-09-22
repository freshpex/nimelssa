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
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Error getting session:', sessionError);
          setUser(null);
          setLoading(false);
          return;
        }
        
        if (session) {
          console.log('Found existing session, fetching user data...');
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('id, email, role')
            .eq('id', session.user.id)
            .single();
          
          if (userError) {
            console.error('Error fetching user data:', userError);
            setUser(null);
          } else if (!userData) {
            console.warn('No user data found for session user');
            setUser(null);
          } else {
            console.log('User authenticated:', userData.role);
            setUser(userData as User);
          }
        } else {
          console.log('No active session found');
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
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      });
      
      if (authError) return { error: authError };
      
      if (authData.user) {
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
        
        // Update the user state
        setUser(userData as User);
        return { error: null };
      }
      
      return { error: new Error('No user returned from sign-in') };
    } catch (error) {
      console.error('Unexpected error during sign-in:', error);
      return { error };
    }
  };
  
  const signOut = async () => {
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
