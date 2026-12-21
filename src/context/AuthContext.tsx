import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface AuthContextValue {
  user: { id: string; email: string } | null;
  loading: boolean;
  isDemoAuth: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const DEMO_SESSION_KEY = 'ossp_demo_admin_session';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    if (supabase) {
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (!mounted) return;
          const u: User | null = data.session?.user ?? null;
          setUser(u ? { id: u.id, email: u.email ?? '' } : null);
          setLoading(false);
        })
        .catch(() => {
          if (!mounted) return;
          setUser(null);
          setLoading(false);
        });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!mounted) return;
        const u = session?.user ?? null;
        setUser(u ? { id: u.id, email: u.email ?? '' } : null);
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    // Local preview session when Supabase env vars are not yet populated
    try {
      const saved = localStorage.getItem(DEMO_SESSION_KEY);
      if (saved) setUser(JSON.parse(saved));
    } catch {
      // ignore
    }
    setLoading(false);
    return () => {
      mounted = false;
    };
  }, []);

  async function signIn(email: string, password: string): Promise<{ error: string | null }> {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email ?? email });
      }
      return { error: null };
    }

    // Preview auth fallback when .env isn't connected yet
    if (!email.includes('@') || password.length < 4) {
      return { error: 'Enter a valid email address and password (minimum 4 characters).' };
    }
    const demoUser = { id: 'demo-owner', email: email.trim().toLowerCase() };
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    return { error: null };
  }

  async function signOut(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoAuth: !isSupabaseConfigured,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
