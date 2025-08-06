
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabaseClient';
import type { Session, User } from '@supabase/supabase-js';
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

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.push('/login');
  };

  useEffect(() => {
    setLoading(true);
    const getInitialUser = async () => {
      // Supabase automatically handles session restoration from localStorage
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        try {
          const userProfile = await fetchUserProfile();
          setProfile(userProfile);
        } catch (e) {
          console.error("Initial profile fetch failed, signing out.", e);
          await signOut();
        }
      }
      setLoading(false);
    };

    getInitialUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        setLoading(true);

        if (currentUser) {
          try {
            // A small delay helps ensure the DB trigger for new users has completed
            await new Promise(res => setTimeout(res, 500)); 
            const userProfile = await fetchUserProfile();
            setProfile(userProfile);
          } catch (error) {
            console.error("Profile fetch on auth change failed, signing out.", error);
            await signOut();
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

  const value = { user, profile, loading, signOut };
  
  // Display a global loader while the initial session is being determined.
  if (loading) {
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
