
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabaseClient';
import type { Session, User, AuthError } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { fetchUserProfile, UserProfile } from '@/lib/user';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // 1. Check for an active session on initial load
    const getInitialSession = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        try {
          const fetchedProfile = await fetchUserProfileWithRetry(session.user.id);
          setProfile(fetchedProfile);
        } catch (error) {
          console.error("Initial profile fetch failed:", error);
          // If profile fetch fails, sign out to clear bad state
          await signOut();
        }
      }
      setLoading(false); // Done loading initial session
    };

    getInitialSession();

    // 2. Set up a listener for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setLoading(true);
        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          try {
            const fetchedProfile = await fetchUserProfileWithRetry(currentUser.id);
            setProfile(fetchedProfile);
          } catch (error) {
            console.error("Profile fetch on auth change failed:", error);
            await signOut();
          }
        } else {
          setProfile(null);
        }
        setLoading(false); // Done loading after state change
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);
  
  // This effect handles redirection AFTER the profile has been loaded.
  useEffect(() => {
    if (!loading && user && profile) {
        const currentPath = window.location.pathname;
        if (['/login', '/signup'].includes(currentPath)) {
             router.replace('/dashboard');
        }
    }
  }, [user, profile, loading, router]);


  const fetchUserProfileWithRetry = async (userId: string, retries = 3, delay = 500) => {
    for (let i = 0; i < retries; i++) {
        try {
            const profileData = await fetchUserProfile();
            if (profileData) return profileData;
            // If profile is null but no error, it might be a replication delay
            // so we'll retry.
        } catch (error: any) {
             // If it's an auth error (like invalid token), sign out immediately.
            if (error instanceof AuthError || (error && error.message.includes('AuthApiError'))) {
                console.error("Authentication error detected, signing out.", error);
                await signOut();
                // Throw a specific error to stop retries
                throw new Error("User authentication invalid, signed out."); 
            }
            if (i === retries - 1) throw error; // Rethrow last error if not an auth error
            await new Promise(res => setTimeout(res, delay * (i + 1))); // Incremental backoff
        }
    }
    throw new Error("Failed to fetch profile after multiple retries.");
  };


  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    // Use window.location to force a full page reload to the login screen,
    // which helps clear any stale state.
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
       window.location.href = '/login';
    }
  };

  const value = { user, profile, loading, signOut };
  
  if (loading && typeof window !== 'undefined' && ['/login', '/signup'].includes(window.location.pathname)) {
      // Don't show the global loader for login/signup pages to prevent layout shifts
  } else if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
          <p>Loading your session...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
