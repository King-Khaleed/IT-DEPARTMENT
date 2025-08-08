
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
 * @returns The user profile object, or null if not found.
 * @throws An error only if the user session is not found.
 */
export async function fetchUserProfile(): Promise<UserProfile | null> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    // This should not happen if called from within an auth-protected context,
    // but it's a good safeguard.
    throw new Error('No user session found.');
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

    