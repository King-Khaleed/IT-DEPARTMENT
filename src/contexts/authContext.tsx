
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
        setLoading(true);
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (event === "SIGNED_OUT") {
          setProfile(null);
          router.push('/login');
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (user: User) => {
      try {
        const { data, error } = await supabase
            .from('profiles')
            .select('role, full_name')
            .eq('id', user.id)
            .single();

        if (error) {
          console.warn('Could not fetch profile, retrying...', error.message);
          // Simple retry mechanism
          await new Promise(res => setTimeout(res, 500));
          const { data: retryData, error: retryError } = await supabase
            .from('profiles')
            .select('role, full_name')
            .eq('id', user.id)
            .single();
          
          if (retryError) throw retryError;
          setProfile({ role: retryData.role as Role, fullName: retryData.full_name });

        } else if (data) {
           setProfile({ role: data.role as Role, fullName: data.full_name });
        } else {
           setProfile(null);
        }
    } catch (error) {
        console.error('Error fetching profile:', error);
        setProfile(null);
    }
  };

  useEffect(() => {
    if (user && !profile) {
        fetchProfile(user);
    } else if (!user) {
        setProfile(null);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && user && profile) {
      const targetPath = `/dashboard/${profile.role}`;
      if(window.location.pathname !== targetPath && !window.location.pathname.startsWith('/dashboard')) {
        router.push(targetPath);
      }
    }
  }, [user, profile, loading, router]);


  const signOut = async () => {
    await supabase.auth.signOut();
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
