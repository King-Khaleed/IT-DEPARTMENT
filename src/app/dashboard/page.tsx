
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/authContext';

export default function DashboardRedirector() {
  const { profile, loading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      // Still waiting for session and profile...
      return;
    }

    if (!user) {
      // If not loading and no user, they shouldn't be here.
      router.replace('/login');
      return;
    }

    if (user && profile) {
      const { role } = profile;
      if (role === 'owner') {
        router.replace('/dashboard/owner');
      } else if (role === 'admin') {
        router.replace('/dashboard/admin');
      } else if (role === 'lecturer') {
        router.replace('/dashboard/lecturer');
      } else if (role === 'student') {
        router.replace('/dashboard/student');
      } else {
        // Fallback for unknown roles or if role is null
        console.error("Unknown or null role:", role);
        router.replace('/');
      }
    }
  }, [profile, user, loading, router]);

  // Render a loading state while waiting for the redirect
  return (
    <div className="flex justify-center items-center h-64">
        <p>Verifying credentials and loading your dashboard...</p>
    </div>
  );
}
