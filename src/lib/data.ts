

export type NewsItem = {
  id?: number;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  image_url: string;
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
  profiles?: { full_name: string } | null;
};

export type StaffMember = {
  id?: number;
  name: string;
  title: string;
  imageUrl: string;
  email: string;
};

export type GalleryImage = {
  id: number;
  src: string;
  alt: string | null;
  hint: string | null;
};

export type Document = {
  id: number;
  title: string;
  date: string;
  version: string | null;
  url: string;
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

// Mock data is now fetched from Supabase. This file primarily serves to define types.
// The data below is kept as a fallback or for reference during development.

export const newsItems: NewsItem[] = [
  {
    id: 1,
    slug: 'new-cybersecurity-initiative',
    title: 'New Cybersecurity Initiative Launched',
    date: '2023-10-26',
    excerpt: 'The IT Department is proud to announce a new campus-wide cybersecurity awareness program aimed at protecting our digital community.',
    content: '<p>The IT Department is proud to announce a new campus-wide cybersecurity awareness program aimed at protecting our digital community. This initiative, named "SecureU", will include a series of workshops, online training modules, and phishing simulations throughout the academic year.</p><p>Our goal is to empower every student, faculty, and staff member with the knowledge to identify and avoid cyber threats. "In today\'s digital age, cybersecurity is a shared responsibility," said Dr. Evelyn Reed, Head of the IT Department. "The SecureU program is a critical step in building a more resilient and secure campus network."</p><p>The program kicks off next month with a keynote address from a leading cybersecurity expert. All university members are encouraged to participate.</p>',
    image_url: 'https://placehold.co/800x600.png',
  },
];

export const galleryImages: GalleryImage[] = [
  { id: 1, src: 'https://placehold.co/600x400.png', alt: 'Students in a computer lab', hint: 'computer lab' },
];

export const courses: Course[] = [
  {
    id: 1,
    slug: 'intro-to-programming',
    title: 'Introduction to Programming',
    code: 'CS101',
    credits: 3,
    description: 'A foundational course on the principles of programming using Python. No prior experience required.',
    fullDescription: '<p>This course introduces the fundamental concepts of procedural programming. Topics include data types, control structures, functions, arrays, and the mechanics of running, testing, and debugging. The course uses the Python programming language to illustrate these concepts. Students will solve a variety of computational problems, gaining hands-on experience in software development.</p><p>By the end of this course, students will be able to:<ul><li>Understand basic programming constructs.</li><li>Design and implement small-scale Python programs.</li><li>Apply problem-solving skills to computational challenges.</li><li>Debug and test their code effectively.</li></ul></p>',
  },
];

export const staffMembers: StaffMember[] = [
  {
    id: 1,
    name: 'Dr. Evelyn Reed',
    title: 'Head of Department',
    imageUrl: 'https://placehold.co/400x400.png',
    email: 'e.reed@university.edu',
  },
];

export const documents: Document[] = [
    { id: 1, type: 'newsletter', title: 'IT Insights - Q3 2023', date: '2023-09-30', version: '3.1', url: '#' },
    { id: 2, type: 'timetable', title: 'Fall 2023 - CS Undergraduate', date: '2023-08-15', version: 'Final', url: '#' },
];

export const courseMaterials: CourseMaterial[] = [
    { id: 1, course_id: 1, title: 'Mock Syllabus', file_url: '#', file_path: '', uploaded_at: new Date().toISOString(), lecturer_id: '', courses: { title: 'Intro to Programming' } }
];

    

    