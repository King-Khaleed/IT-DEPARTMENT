
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabaseClient';
import type { Session, User } from '@supabase/supabase-js';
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
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      setLoading(false);
    };

    getInitialSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (event === "SIGNED_OUT") {
          setProfile(null);
          // No need to push here, the other useEffect handles it.
        } else if (currentUser) {
            await fetchProfile(currentUser);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user && !profile) {
        fetchProfile(user);
    } else if (!user) {
        setProfile(null);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && user && profile) {
      const targetPath = `/dashboard`; // Let the dashboard redirector handle role-based routing
      if (
        !window.location.pathname.startsWith('/dashboard') &&
        window.location.pathname !== '/login' &&
        window.location.pathname !== '/signup'
        ) {
        // Only redirect if they are on a public page
      } else if (window.location.pathname === '/login' || window.location.pathname === '/signup') {
        router.push(targetPath);
      }
    } else if (!loading && !user) {
       if (window.location.pathname.startsWith('/dashboard')) {
        router.push('/login');
      }
    }
  }, [user, profile, loading, router]);


  const fetchProfile = async (user: User) => {
    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('role, full_name')
                .eq('id', user.id)
                .single();

            if (error && error.code !== 'PGRST116') { // PGRST116 is "exact one row not found"
                throw error;
            }
            
            if (data) {
                setProfile({ role: data.role as Role, fullName: data.full_name });
                return; // Success, exit loop
            }

            // If no data and no critical error, it's a race condition. Wait and retry.
            attempt++;
            if(attempt < maxRetries) {
               await new Promise(res => setTimeout(res, 500 * attempt)); // wait 0.5s, 1s
            }

        } catch (error) {
            console.error(`Error fetching profile (attempt ${attempt + 1}):`, error);
            setProfile(null);
            // On critical error, stop retrying
            return; 
        }
    }
    // If all retries fail
    console.error('Failed to fetch profile after multiple attempts.');
    setProfile(null);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setUser(null);
    router.push('/login');
  };

  const value = { user, profile, loading, signOut };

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

