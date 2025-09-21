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
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        const { data: userData, error } = await supabase
          .from('users')
          .select('id, email, role')
          .eq('id', session.user.id)
          .single();
        
        if (error || !userData) {
          setUser(null);
        } else {
          setUser(userData as User);
        }
      }
      
      setLoading(false);
    };
    
    checkUser();
    
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          const { data: userData, error } = await supabase
            .from('users')
            .select('id, email, role')
            .eq('id', session.user.id)
            .single();
          
          if (error || !userData) {
            setUser(null);
          } else {
            setUser(userData as User);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          navigate('/');
        }
      }
    );
    
    return () => {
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
