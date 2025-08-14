
import { supabase } from './supabaseClient';

export type Role = 'student' | 'lecturer' | 'staff' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  avatar_url?: string;
}

/**
 * Fetches the currently authenticated user's profile from the 'profiles' table.
 * @returns The user profile object, or null if not found.
 * @throws An error only if the user session is not found.
 */
export async function fetchUserProfile(): Promise<UserProfile | null> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    // This can happen if the session expires or token is invalid.
    // The AuthProvider will handle this by signing the user out.
    console.warn('No user session found while fetching profile.');
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // If there's an error (and it's not "0 rows"), something is wrong.
  if (profileError && profileError.code !== 'PGRST116') {
    console.error('Error fetching profile from database:', profileError);
    // Don't throw, as the AuthProvider will handle sign-out on persistent errors.
    return null;
  }

  // Return the profile data, or null if it doesn't exist yet.
  return profile as UserProfile | null;
}
