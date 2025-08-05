
import { supabase } from './supabaseClient';

export type Role = 'student' | 'lecturer' | 'admin' | 'owner';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
}

/**
 * Fetches the currently authenticated user's profile from the 'profiles' table.
 * @returns The user profile object.
 * @throws An error if the session or profile is not found.
 */
export async function fetchUserProfile(): Promise<UserProfile> {
  // First, get the current user from Supabase auth.
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('No user session found. Please log in.');
  }

  // Then, fetch the corresponding profile from the 'profiles' table.
  // The RLS policy ensures a user can only fetch their own profile.
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    console.error('Error fetching profile from database:', profileError);
    throw new Error('User profile not found in database. The profile might not have been created yet.');
  }

  return profile as UserProfile;
}
