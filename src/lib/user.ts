import { supabase } from './supabaseClient';
import type { User } from '@supabase/supabase-js';

export type Role = 'student' | 'lecturer' | 'admin' | 'owner';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
}

/**
 * Fetches the user profile from the 'profiles' table.
 * @returns The user profile object.
 * @throws An error if the session or profile is not found.
 */
export async function fetchUserProfile(): Promise<UserProfile> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('No user session found.');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    console.error('Error fetching profile from DB:', profileError);
    throw new Error('User profile not found in database.');
  }

  return profile as UserProfile;
}
