export type NewsItem = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content: string;
  imageUrl: string;
};

export type Course = {
  slug: string;
  title: string;
  description: string;
  credits: number;
  code: string;
  fullDescription: string;
};

export type StaffMember = {
  name: string;
  title: string;
  imageUrl: string;
  email: string;
};

export type GalleryImage = {
  id: number;
  src: string;
  alt: string;
  hint: string;
};

export type Document = {
  title: string;
  date: string;
  version: string;
  url: string;
};

export const newsItems: NewsItem[] = [
  {
    slug: 'new-cybersecurity-initiative',
    title: 'New Cybersecurity Initiative Launched',
    date: '2023-10-26',
    excerpt: 'The IT Department is proud to announce a new campus-wide cybersecurity awareness program aimed at protecting our digital community.',
    content: '<p>The IT Department is proud to announce a new campus-wide cybersecurity awareness program aimed at protecting our digital community. This initiative, named "SecureU", will include a series of workshops, online training modules, and phishing simulations throughout the academic year.</p><p>Our goal is to empower every student, faculty, and staff member with the knowledge to identify and avoid cyber threats. "In today\'s digital age, cybersecurity is a shared responsibility," said Dr. Evelyn Reed, Head of the IT Department. "The SecureU program is a critical step in building a more resilient and secure campus network."</p><p>The program kicks off next month with a keynote address from a leading cybersecurity expert. All university members are encouraged to participate.</p>',
    imageUrl: 'https://placehold.co/800x600.png',
  },
  {
    slug: 'upgraded-wifi-network',
    title: 'Campus WiFi Network Upgrade Complete',
    date: '2023-09-15',
    excerpt: 'We have successfully completed the upgrade of the campus WiFi network, providing faster speeds and more reliable connections for everyone.',
    content: '<p>We are thrilled to announce the successful completion of our campus-wide WiFi network upgrade. The new system, WiFi 6E, offers significantly faster speeds, lower latency, and increased capacity to handle the growing number of devices on campus.</p><p>This multi-month project involved installing over 500 new access points and upgrading our core network infrastructure. Students and staff can now enjoy a smoother online experience, whether they are in classrooms, libraries, or residence halls.</p><p>To connect to the new network, simply select the "University-WiFi-6E" network and log in with your university credentials.</p>',
    imageUrl: 'https://placehold.co/800x600.png',
  },
  {
    slug: 'e-learning-platform-maintenance',
    title: 'Scheduled Maintenance for E-Learning Platform',
    date: '2023-08-01',
    excerpt: 'The E-Learning platform will be temporarily unavailable this weekend for scheduled maintenance and feature updates.',
    content: '<p>Please be advised that the university\'s E-Learning platform will undergo scheduled maintenance from Saturday, August 5th at 10:00 PM to Sunday, August 6th at 6:00 AM. During this time, the platform will be inaccessible.</p><p>This maintenance window will allow us to apply critical security patches and roll out new features, including an improved grading interface for faculty and a more intuitive dashboard for students. We appreciate your patience as we work to enhance our E-Learning environment.</p>',
    imageUrl: 'https://placehold.co/800x600.png',
  },
];

export const galleryImages: GalleryImage[] = [
  { id: 1, src: 'https://placehold.co/600x400.png', alt: 'Students in a computer lab', hint: 'computer lab' },
  { id: 2, src: 'https://placehold.co/400x600.png', alt: 'IT staff helping a student', hint: 'tech support' },
  { id: 3, src: 'https://placehold.co/600x400.png', alt: 'Data center server racks', hint: 'server room' },
  { id: 4, src: 'https://placehold.co/600x400.png', alt: 'University library with students on laptops', hint: 'students laptops' },
  { id: 5, src: 'https://placehold.co/400x600.png', alt: 'A student attending a virtual class', hint: 'virtual class' },
  { id: 6, src: 'https://placehold.co/600x400.png', alt: 'Close-up of network cables', hint: 'network cables' },
  { id: 7, src: 'https://placehold.co/600x400.png', alt: 'Smart classroom with interactive whiteboard', hint: 'smart classroom' },
  { id: 8, src: 'https://placehold.co/600x400.png', alt: 'Campus building exterior', hint: 'university building' },
];

export const courses: Course[] = [
  {
    slug: 'intro-to-programming',
    title: 'Introduction to Programming',
    code: 'CS101',
    credits: 3,
    description: 'A foundational course on the principles of programming using Python. No prior experience required.',
    fullDescription: '<p>This course introduces the fundamental concepts of procedural programming. Topics include data types, control structures, functions, arrays, and the mechanics of running, testing, and debugging. The course uses the Python programming language to illustrate these concepts. Students will solve a variety of computational problems, gaining hands-on experience in software development.</p><p>By the end of this course, students will be able to:<ul><li>Understand basic programming constructs.</li><li>Design and implement small-scale Python programs.</li><li>Apply problem-solving skills to computational challenges.</li><li>Debug and test their code effectively.</li></ul></p>',
  },
  {
    slug: 'database-systems',
    title: 'Database Systems',
    code: 'IT255',
    credits: 4,
    description: 'Learn about the design, implementation, and management of relational database systems.',
    fullDescription: '<p>This course covers the fundamentals of database systems. Topics include the relational model, SQL, database design using the E-R model, and normalization. Students will also explore more advanced topics such as transaction management, concurrency control, and database security.</p><p>Practical experience is gained through projects involving the design and implementation of a database for a real-world application using a modern database management system like PostgreSQL. Prerequisite: CS101 or equivalent programming experience.</p>',
  },
  {
    slug: 'networking-fundamentals',
    title: 'Networking Fundamentals',
    code: 'IT320',
    credits: 4,
    description: 'An exploration of computer networks, from the physical layer to the application layer.',
    fullDescription: '<p>This course provides a comprehensive introduction to computer networks and the Internet. It follows a top-down approach, starting from the application layer and working down to the physical layer. Topics include the TCP/IP protocol suite, HTTP, DNS, socket programming, reliable data transfer, routing, and wireless networks.</p><p>Students will complete several programming assignments and labs to gain a deeper understanding of network protocols and concepts. Prerequisite: CS101.</p>',
  },
  {
    slug: 'web-development',
    title: 'Web Development',
    code: 'IT410',
    credits: 3,
    description: 'Build modern, responsive web applications using HTML, CSS, JavaScript, and React.',
    fullDescription: '<p>This course provides a comprehensive introduction to front-end web development. Students will learn to build dynamic and interactive web applications using modern technologies. The curriculum covers HTML5, CSS3 (including Flexbox and Grid), JavaScript (ES6+), and the React library.</p><p>Key concepts include component-based architecture, state management, and interacting with REST APIs. A significant portion of the course is dedicated to a final project where students will design and build a full-featured web application. Prerequisite: IT255.</p>',
  },
];

export const staffMembers: StaffMember[] = [
  {
    name: 'Dr. Evelyn Reed',
    title: 'Head of Department',
    imageUrl: 'https://placehold.co/400x400.png',
    email: 'e.reed@university.edu',
  },
  {
    name: 'Marcus Chen',
    title: 'Network Administrator',
    imageUrl: 'https://placehold.co/400x400.png',
    email: 'm.chen@university.edu',
  },
  {
    name: 'Priya Sharma',
    title: 'Systems Analyst',
    imageUrl: 'https://placehold.co/400x400.png',
    email: 'p.sharma@university.edu',
  },
  {
    name: 'David Lee',
    title: 'Helpdesk Supervisor',
    imageUrl: 'https://placehold.co/400x400.png',
    email: 'd.lee@university.edu',
  },
];

export const newsletters: Document[] = [
    { title: 'IT Insights - Q3 2023', date: '2023-09-30', version: '3.1', url: '#' },
    { title: 'IT Insights - Q2 2023', date: '2023-06-30', version: '3.0', url: '#' },
    { title: 'IT Insights - Q1 2023', date: '2023-03-31', version: '2.9', url: '#' },
    { title: 'IT Insights - Q4 2022', date: '2022-12-31', version: '2.8', url: '#' },
];

export const timetables: Document[] = [
    { title: 'Fall 2023 - CS Undergraduate', date: '2023-08-15', version: 'Final', url: '#' },
    { title: 'Fall 2023 - IT Graduate', date: '2023-08-15', version: 'Final', url: '#' },
    { title: 'Spring 2023 - CS Undergraduate', date: '2023-01-10', version: 'Final', url: '#' },
    { title: 'Spring 2023 - IT Graduate', date: '2023-01-10', version: 'Final', url: '#' },
];
