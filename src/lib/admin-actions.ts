
'use server';

import { createClient } from '@supabase/supabase-js';
import { Course, Document } from './data';
import { UserProfile, Lecturer } from '@/app/dashboard/admin/page';
import { courses as mockCourses, documents as mockDocuments } from './data';

// This admin client can bypass RLS policies
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function fetchAdminDashboardData() {
  try {
    const usersRes = supabaseAdmin.from('profiles').select('*');
    const coursesRes = supabaseAdmin.from('courses').select('*, lecturer:profiles(full_name)');
    const documentsRes = supabaseAdmin.from('documents').select('*');
    const lecturersRes = supabaseAdmin.from('profiles').select('id, full_name').eq('role', 'lecturer');

    const [
      { data: usersData, error: usersError },
      { data: coursesData, error: coursesError },
      { data: documentsData, error: documentsError },
      { data: lecturersData, error: lecturersError },
    ] = await Promise.all([usersRes, coursesRes, documentsRes, lecturersRes]);

    if (usersError) throw usersError;
    if (coursesError) throw coursesError;
    if (documentsError) throw documentsError;
    if (lecturersError) throw lecturersError;
    
    const formattedCourses = (coursesData || []).map((c: any) => ({
      ...c,
      lecturerName: c.lecturer?.full_name || 'Unassigned',
    }));

    return {
      users: (usersData as UserProfile[]) || [],
      courses: formattedCourses as Course[],
      documents: (documentsData as Document[]) || [],
      lecturers: (lecturersData as Lecturer[]) || [],
    };
  } catch (error: any) {
    console.error('Server-side fetch failed:', error.message);
    // Return mock data as a fallback to prevent the page from crashing
    return {
      users: [],
      courses: mockCourses,
      documents: mockDocuments,
      lecturers: [],
    };
  }
}
