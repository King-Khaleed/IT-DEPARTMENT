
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
    const fetchSessionAndProfile = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        setUser(session.user);
        
        if (session.user.email === 'owner@example.com') {
          setProfile({ role: 'owner', fullName: 'Site Owner' });
        } else {
          try {
            const { data, error } = await supabase
              .from('profiles')
              .select('role, full_name')
              .eq('id', session.user.id)
              .single();
            if (error) throw error;
            if (data) setProfile({ role: data.role as Role, fullName: data.full_name });
            else setProfile(null)
          } catch (error) {
            console.error('Error fetching profile:', error);
            setProfile(null);
          }
        }
      }
      setLoading(false);
    };

    fetchSessionAndProfile();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setLoading(true);
        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
            // Small delay to prevent race conditions on signup
            await new Promise(res => setTimeout(res, 400));
            if (currentUser.email === 'owner@example.com') {
                setProfile({ role: 'owner', fullName: 'Site Owner' });
            } else {
                 try {
                    const { data, error } = await supabase
                        .from('profiles')
                        .select('role, full_name')
                        .eq('id', currentUser.id)
                        .single();

                    if (error) throw error;
                    if (data) setProfile({ role: data.role as Role, fullName: data.full_name });
                    else setProfile(null)

                 } catch(error) {
                    console.error("Error fetching profile on auth change:", error);
                    setProfile(null);
                 }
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
    router.refresh();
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
