import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabaseClient';
import { Course } from '@/lib/data';

type Props = {
  params: { slug: string };
};

export async function generateStaticParams() {
    try {
        const { data: courses, error } = await supabase.from('courses').select('slug');
        if (error || !courses) return [];
        return courses.map((course) => ({
            slug: course.slug,
        }));
    } catch (error) {
        return [];
    }
}

async function getCourse(slug: string): Promise<Course | null> {
    try {
        const { data, error } = await supabase
            .from('courses')
            .select('*')
            .eq('slug', slug)
            .single();

        if (error) {
            console.error('Error fetching course:', error);
            return null;
        }
        return data;
    } catch (error) {
        console.error('Error in getCourse:', error);
        return null;
    }
}


export default async function CourseDetailPage({ params }: Props) {
  const course = await getCourse(params.slug);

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
