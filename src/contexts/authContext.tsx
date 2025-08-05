
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabaseClient';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';

export type Role = 'owner' | 'admin' | 'lecturer' | 'student' | null;

interface Profile {
  role: Role;
  fullName: string;
}
interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true); // Start as true
  const router = useRouter();

  useEffect(() => {
    // 1. Initial check for session on component mount
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        await fetchProfile(currentUser);
      }
      // This is the only place we should set loading to false.
      setLoading(false);
    };

    getInitialSession();

    // 2. Set up a listener for authentication state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
            // Give Supabase a moment to propagate the session before fetching profile
            await fetchProfile(currentUser);
        } else {
            setProfile(null);
        }

        // Redirect on sign-in/sign-out
        if (event === "SIGNED_IN") {
            // The redirect will be handled by pages now, based on profile.
        } else if (event === "SIGNED_OUT") {
            router.push('/login');
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Function to fetch profile and set state
  const fetchProfile = async (user: User | null) => {
      if (!user) {
          setProfile(null);
          return;
      }

      try {
          const { data, error } = await supabase
              .from('profiles')
              .select('role, full_name')
              .eq('id', user.id)
              .single();

          if (error) throw error;
          
          if (data) {
             setProfile({ role: data.role as Role, fullName: data.full_name });
          }
          else setProfile(null)
      } catch (error) {
          console.error('Error fetching profile:', error);
          setProfile(null);
      }
    };


  const signOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    // The onAuthStateChange listener will handle setting user and profile to null
    // It will also handle the redirect.
    // Let's ensure a clean state immediately though
    setUser(null);
    setProfile(null);
    router.push('/login');
    setLoading(false);
  };

  const value = { user, profile, loading, signOut };

  // While loading, you might want to show a global spinner
  // or a blank page, but not the whole layout to prevent flickering.
  // For now, returning children and letting individual pages handle their loading state
  // is fine, especially since loading is now more reliable.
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
