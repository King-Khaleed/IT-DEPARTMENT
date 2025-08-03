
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
      if(session) {
        setUser(session.user);
        await fetchProfile(session.user);
      }
      setLoading(false);
    }
    
    getInitialSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event: AuthChangeEvent, session: Session | null) => {
        setLoading(true); // Set loading to true while we process the change
        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          await fetchProfile(currentUser);
          if (event === 'SIGNED_IN') {
              const { data } = await supabase.from('profiles').select('role').eq('id', currentUser.id).single();
              const role = data?.role;
              if (role === 'owner') router.push('/dashboard/owner');
              else if (role === 'admin') router.push('/dashboard/admin');
              else if (role === 'lecturer') router.push('/dashboard/lecturer');
              else if (role === 'student') router.push('/dashboard/student');
              else router.push('/dashboard');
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
  }, [router]);

  const fetchProfile = async (user: User) => {
    // The owner role is determined by email and doesn't need a profile lookup.
    if (user.email === 'owner@example.com') {
      setProfile({ role: 'owner', fullName: 'Site Owner' });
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
        setProfile({
          role: data.role as Role,
          fullName: data.full_name
        });
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setProfile(null);
    }
  };

  const signOut = async () => {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) {
            // Log the error but don't block the sign-out process
            console.error("Error signing out from Supabase:", error);
        }
    } catch (error) {
        console.error("Error during sign out process:", error);
    } finally {
        // These should always run to clear client state and redirect
        setUser(null);
        setProfile(null);
        router.push('/');
        router.refresh();
    }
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
