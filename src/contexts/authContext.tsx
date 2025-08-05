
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
  const [loading, setLoading] = useState(true); // Always start true
  const router = useRouter();

  // Function to fetch profile from the database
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

        if (error) {
          // This can happen if the profile is not yet created by the trigger.
          // It's not a critical app failure, so we log it and continue.
          console.warn('Could not fetch profile:', error.message);
          setProfile(null);
          return;
        }
        
        if (data) {
           setProfile({ role: data.role as Role, fullName: data.full_name });
        } else {
           // This case is important for when a user exists in auth but not profiles yet
           console.warn(`No profile found in database for user ${user.id}`);
           setProfile(null);
        }
    } catch (error) {
        console.error('Error fetching profile:', error);
        setProfile(null);
    }
  };


  useEffect(() => {
    // 1. Get initial session
    const getInitialSession = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        await fetchProfile(currentUser);
      }
      setLoading(false);
    };

    getInitialSession();

    // 2. Set up a listener for authentication state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          setLoading(true);
          await fetchProfile(currentUser);
          setLoading(false);
        } else {
          setProfile(null);
        }
        
        if (event === "SIGNED_OUT") {
          router.push('/login');
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []); // Run only once on mount
  
  // Effect to handle redirection after profile is loaded
  useEffect(() => {
    if (!loading && user && profile) {
      const targetPath = `/dashboard/${profile.role}`;
      // Use replace to avoid the login page being in the history stack
      router.replace(targetPath);
    }
  }, [user, profile, loading, router]);


  const signOut = async () => {
    await supabase.auth.signOut();
    // The onAuthStateChange listener will handle setting user/profile to null and redirecting
  };

  const value = { user, profile, loading, signOut };
  
  if (loading) {
    return (
        <div className="flex justify-center items-center h-screen bg-background">
            <p className="text-lg text-muted-foreground">Loading your dashboard...</p>
        </div>
    )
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
