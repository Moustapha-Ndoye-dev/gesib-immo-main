import React, { createContext, useEffect, useState, useMemo, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  readonly user: User | null;
  readonly session: Session | null;
  readonly loading: boolean;
  readonly signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  readonly signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  readonly signOut: () => Promise<void>;
  readonly createAdminUser: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  readonly deleteAdminUser: (userId: string) => Promise<{ error: Error | null }>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { readonly children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        }
      }
    });
    return { error };
  }, []);

  const createAdminUser = useCallback(async (email: string, password: string, fullName: string) => {
    try {
      // Get current session token
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      
      if (!currentSession) {
        return { error: new Error('No active session') };
      }

      // Call edge function to create admin user without affecting current session
      const { data, error } = await supabase.functions.invoke('create-admin-user', {
        body: { email, password, fullName },
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`
        }
      });

      if (error) {
        console.error('Edge function error:', error);
        return { error: new Error(error.message || 'Failed to create admin user') };
      }

      if (data?.error) {
        return { error: new Error(data.error) };
      }

      return { error: null };
    } catch (err) {
      console.error('Unexpected error:', err);
      return { error: err instanceof Error ? err : new Error('Unknown error') };
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const deleteAdminUser = useCallback(async (userId: string) => {
    try {
      // Get current session token
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      
      if (!currentSession) {
        return { error: new Error('No active session') };
      }

      console.log('[AuthContext] Calling delete-admin-user edge function for:', userId);

      // Call edge function to delete admin user
      const { data, error } = await supabase.functions.invoke('delete-admin-user', {
        body: { userId },
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`
        }
      });

      if (error) {
        console.error('[AuthContext] Edge function error:', error);
        return { error: new Error(error.message || 'Failed to delete admin user') };
      }

      if (data?.error) {
        console.error('[AuthContext] Function returned error:', data.error);
        return { error: new Error(data.error) };
      }

      console.log('[AuthContext] User deleted successfully:', data);
      return { error: null };
    } catch (err) {
      console.error('[AuthContext] Unexpected error:', err);
      return { error: err instanceof Error ? err : new Error('Unknown error') };
    }
  }, []);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    createAdminUser,
    deleteAdminUser,
  }), [user, session, loading, signIn, signUp, signOut, createAdminUser, deleteAdminUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
