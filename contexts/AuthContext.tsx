import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { User } from '@/types';

const DEMO_USER: User = {
  id: 'demo-user',
  name: 'You',
  email: 'demo@homeiz.app',
  avatarColor: '#2F41DD',
};

const SESSION_KEY = 'homeiz_session';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isDemo: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  continueAsDemo: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function persistUser(user: User | null, isDemo: boolean) {
  if (user) {
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ user, isDemo }));
  } else {
    await AsyncStorage.removeItem(SESSION_KEY);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { user: User; isDemo: boolean };
          if (mounted) {
            setUser(parsed.user);
            setIsDemo(parsed.isDemo);
          }
          return;
        }

        if (isSupabaseConfigured && supabase) {
          const { data } = await supabase.auth.getSession();
          const sessionUser = data.session?.user;
          if (sessionUser && mounted) {
            const nextUser: User = {
              id: sessionUser.id,
              name: sessionUser.user_metadata?.name ?? sessionUser.email?.split('@')[0] ?? 'Flatmate',
              email: sessionUser.email ?? '',
              avatarColor: '#2F41DD',
            };
            setUser(nextUser);
            setIsDemo(false);
          }
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const applyUser = useCallback(async (next: User | null, demo: boolean) => {
    setUser(next);
    setIsDemo(demo);
    await persistUser(next, demo);
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured || !supabase) {
        await applyUser(
          { id: `local-${Date.now()}`, name: email.split('@')[0], email, avatarColor: '#2F41DD' },
          true
        );
        return;
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const sessionUser = data.user;
      if (!sessionUser) throw new Error('No user returned');
      await applyUser(
        {
          id: sessionUser.id,
          name: sessionUser.user_metadata?.name ?? email.split('@')[0],
          email: sessionUser.email ?? email,
          avatarColor: '#2F41DD',
        },
        false
      );
    },
    [applyUser]
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      if (!isSupabaseConfigured || !supabase) {
        await applyUser({ id: `local-${Date.now()}`, name, email, avatarColor: '#FF600E' }, true);
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) throw error;
      const sessionUser = data.user;
      if (!sessionUser) throw new Error('No user returned');
      await applyUser(
        { id: sessionUser.id, name, email, avatarColor: '#FF600E' },
        false
      );
    },
    [applyUser]
  );

  const signInWithGoogle = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      await applyUser(
        { id: 'google-demo', name: 'Google User', email: 'google@homeiz.app', avatarColor: '#66D7D1' },
        true
      );
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    if (error) throw error;
  }, [applyUser]);

  const continueAsDemo = useCallback(async () => {
    await applyUser(DEMO_USER, true);
  }, [applyUser]);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    await applyUser(null, false);
  }, [applyUser]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isDemo,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      continueAsDemo,
      signOut,
    }),
    [user, loading, isDemo, signInWithEmail, signUpWithEmail, signInWithGoogle, continueAsDemo, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
