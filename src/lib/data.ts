
// This file defines the data structures for the application.
// It serves as a single source of truth for TypeScript types.

import type { Role } from './user';

export type NewsItem = {
  id?: number;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  image_url?: string | null;
};

export type Course = {
  id?: number;
  slug: string;
  title: string;
  description: string;
  credits: number;
  code: string;
  fullDescription: string;
  lecturer_id?: string | null;
  document_url?: string | null;
  document_file_path?: string | null;
  // This will be populated client-side
  lecturerName?: string;
};

export type StaffMember = {
  id?: string; // Should match profile id
  name: string;
  title: string; // This could be the 'role' from the profile
  imageUrl: string; // This could be 'avatar_url' from the profile
  email: string;
};

export type GalleryImage = {
  id: number;
  src: string;
  alt: string | null;
  hint: string | null;
  file_path: string;
};

export type Document = {
  id: number;
  title: string;
  date: string;
  version: string | null;
  url: string;
  file_path: string;
  type: 'newsletter' | 'timetable';
};

export type CourseMaterial = {
    id: number;
    course_id: number;
    title: string;
    file_url: string;
    file_path: string;
    uploaded_at: string;
    lecturer_id: string;
    courses?: { title: string };
}

    