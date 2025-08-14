
"use client"
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

type Props = {
  params: { slug: string };
};

// Placeholder for a single course
const course = {
  code: 'CS101',
  title: 'Introduction to Programming',
  credits: 3,
  fullDescription: '<p>This course introduces the fundamental concepts of procedural programming. Topics include data types, control structures, functions, arrays, and the mechanics of running, testing, and debugging. The course uses the Python programming language to illustrate these concepts. Students will solve a variety of computational problems, gaining hands-on experience in software development.</p><p>By the end of this course, students will be able to:<ul><li>Understand basic programming constructs.</li><li>Design and implement small-scale Python programs.</li><li>Apply problem-solving skills to computational challenges.</li><li>Debug and test their code effectively.</li></ul></p>'
};


export default function CourseDetailPage({ params }: Props) {
  // In a real app, you would fetch course data based on params.slug
  // For this placeholder, we'll just use the static course object.
  // If no course was found, you would call notFound().

  if (!course) {
    notFound();
  }

  return (
    <div className="bg-background">
      <header className="bg-secondary py-20">
        <div className="container mx-auto px-4">
          <Badge variant="default" className="mb-4">{course.code}</Badge>
          <h1 className="text-4xl md:text-5xl font-bold font-headline">{course.title}</h1>
          <p className="mt-4 text-lg text-muted-foreground">{course.credits} Credit Hours</p>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold font-headline mb-4">Course Details</h2>
          <article 
            className="prose dark:prose-invert max-w-none prose-p:text-muted-foreground prose-headings:font-headline prose-li:text-muted-foreground"
            dangerouslySetInnerHTML={{ __html: course.fullDescription }}
          />
          <div className="mt-12 pt-8 border-t">
            <Button asChild>
                <Link href="/courses"> &larr; Back to Courses</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
