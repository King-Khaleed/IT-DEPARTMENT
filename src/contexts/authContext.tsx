
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabaseClient';
import type { Session, User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { fetchUserProfile, UserProfile, Role } from '@/lib/user';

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
    const getInitialData = async () => {
      // Supabase's onAuthStateChange is the primary mechanism for session updates.
      // This immediately sets the user from the session if one exists.
      const { data: { session } } = await supabase.auth.getSession();
      if(session?.user) {
        setUser(session.user);
        try {
          const fetchedProfile = await fetchUserProfile();
          setProfile(fetchedProfile);
        } catch (error) {
          console.error("Initial profile fetch failed:", error);
          // This might happen if RLS is slow or DB is down.
          // The user is logged in, but we can't get their profile.
          // Sign them out to avoid a broken state.
          await signOut();
        }
      }
      setLoading(false);
    };

    getInitialData();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setLoading(true);
        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          try {
            const fetchedProfile = await fetchUserProfile();
            setProfile(fetchedProfile);
          } catch (error) {
            console.error("Profile fetch on auth change failed:", error);
            setProfile(null);
          }
        } else {
          setProfile(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.push('/login');
  };

  const value = { user, profile, loading, signOut };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <p>Loading your dashboard...</p>
        </div>
      ) : (
        children
      )}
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
