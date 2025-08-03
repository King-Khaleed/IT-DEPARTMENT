import { courses } from '@/lib/data';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type Props = {
  params: { slug: string };
};

export async function generateStaticParams() {
  return courses.map((course) => ({
    slug: course.slug,
  }));
}

export default function CourseDetailPage({ params }: Props) {
  const course = courses.find((c) => c.slug === params.slug);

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
