'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { dataService, Profile } from '../lib/data-service';
import { isLiveMode, supabase } from '../lib/supabase';

interface AuthUser {
  id: string;
  email: string;
  username: string;
  full_name: string;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  signUp: (email: string, username: string, fullName: string, password?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resendVerificationEmail: (email: string) => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfileAndSet = async (uid: string, email: string) => {
    try {
      let prof = await dataService.getProfile(uid);

      if (isLiveMode && !prof) {
        // Wait up to 1 second for the DB trigger to create the profile
        await new Promise((resolve) => setTimeout(resolve, 800));
        prof = await dataService.getProfile(uid);
      }

      if (isLiveMode && !prof && supabase) {
        // Create profile directly on database if it doesn't exist
        const session = await supabase.auth.getSession();
        const provider = session.data.session?.user.app_metadata.provider || 'email';
        const rawMeta = session.data.session?.user.user_metadata;
        const username = rawMeta?.username || email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();

        try {
          prof = await (dataService as any).createProfile({
            id: uid,
            email,
            provider,
            username,
            full_name: rawMeta?.full_name || username,
            avatar_url: rawMeta?.avatar_url || null,
            bio: 'Welcome to my writing corner.',
            role: email.toLowerCase() === 'kaushik@whisper.com' ? 'admin' : 'writer'
          });
        } catch (err) {
          console.error('Failed to create profile directly:', err);
          // Try fetching one last time in case it was created concurrently
          prof = await dataService.getProfile(uid);
        }
      }

      if (prof) {
        setProfile(prof);
        setUser({
          id: uid,
          email,
          username: prof.username,
          full_name: prof.full_name || prof.username,
        });
      } else {
        // Fallback profile if profile record doesn't exist yet
        const defaultUsername = email.split('@')[0];
        const localProf: Profile = {
          id: uid,
          username: defaultUsername,
          email,
          provider: 'email',
          full_name: defaultUsername,
          avatar_url: null,
          bio: 'Welcome to my writing corner.',
          website_url: null,
          social_links: {},
          role: email.toLowerCase() === 'kaushik@whisper.com' ? 'admin' : 'writer',
          followers_count: 0,
          following_count: 0,
          total_likes_received: 0,
          created_at: new Date().toISOString(),
        };
        setProfile(localProf);
        setUser({
          id: uid,
          email,
          username: defaultUsername,
          full_name: defaultUsername,
        });
      }
    } catch (err) {
      console.error('Error loading user profile:', err);
    }
  };

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const initializeAuth = async () => {
      setLoading(true);
      try {
        if (isLiveMode && supabase) {
          // Live Supabase Auth State
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            await fetchProfileAndSet(session.user.id, session.user.email || '');
          }

          const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (session?.user) {
              await fetchProfileAndSet(session.user.id, session.user.email || '');
            } else {
              setUser(null);
              setProfile(null);
            }
            setLoading(false);
          });
          unsubscribe = () => subscription.unsubscribe();
        } else {
          // Mock mode
          const sessionUser = await dataService.getCurrentUser();
          if (sessionUser) {
            await fetchProfileAndSet(sessionUser.id, sessionUser.email);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const login = async (email: string, password?: string) => {
    setLoading(true);
    try {
      if (isLiveMode && supabase) {
        await dataService.signIn(email, password);
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          await fetchProfileAndSet(session.user.id, session.user.email || '');
        }
      } else {
        const sessionUser = await dataService.signIn(email, password);
        if (sessionUser) {
          await fetchProfileAndSet(sessionUser.id, sessionUser.email);
        }
      }
    } catch (err) {
      setLoading(false);
      throw err;
    } finally {
      if (!isLiveMode) setLoading(false);
    }
  };

  const signUp = async (email: string, username: string, fullName: string, password?: string) => {
    setLoading(true);
    try {
      if (isLiveMode && supabase) {
        const response = await dataService.signUp(email, username, fullName, password);
        if (response?.session?.user) {
          await fetchProfileAndSet(response.session.user.id, response.session.user.email || '');
        }
      } else {
        const sessionUser = await dataService.signUp(email, username, fullName, password);
        if (sessionUser) {
          await fetchProfileAndSet(sessionUser.id, sessionUser.email);
        }
      }
    } catch (err) {
      setLoading(false);
      throw err;
    } finally {
      if (!isLiveMode) setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      await (dataService as any).signInWithGoogle();
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const resendVerificationEmail = async (email: string) => {
    setLoading(true);
    try {
      await (dataService as any).resendVerificationEmail(email);
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetPasswordForEmail = async (email: string) => {
    setLoading(true);
    try {
      await (dataService as any).resetPasswordForEmail(email);
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (password: string) => {
    setLoading(true);
    try {
      await (dataService as any).updatePassword(password);
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await dataService.signOut();
      setUser(null);
      setProfile(null);
    } catch (err) {
      console.error('Sign out error:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      const prof = await dataService.getProfile(user.id);
      if (prof) setProfile(prof);
    }
  };

  return (
    <AuthContext.Provider
      value={{ 
        user, 
        profile, 
        loading, 
        login, 
        signUp, 
        signInWithGoogle, 
        resendVerificationEmail, 
        resetPasswordForEmail, 
        updatePassword, 
        logout, 
        refreshProfile 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
