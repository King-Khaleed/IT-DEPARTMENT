"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/mockAuthContext';

export default function DashboardRedirector() {
  const { profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && profile) {
      const { role } = profile;
      if (role === 'owner') {
        router.push('/dashboard/owner');
      } else if (role === 'admin') {
        router.push('/dashboard/admin');
      } else if (role === 'lecturer') {
        router.push('/dashboard/lecturer');
      } else if (role === 'student') {
        router.push('/dashboard/student');
      } else {
        // Fallback for unknown roles or if role is null
        router.push('/');
      }
    } else if (!loading && !profile) {
      // If not loading and still no profile, they shouldn't be here.
      router.push('/login');
    }
  }, [profile, loading, router]);

  // Render a loading state while waiting for the redirect
  return (
    <div className="flex justify-center items-center h-64">
        <p>Loading your dashboard...</p>
    </div>
  );
}
