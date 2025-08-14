
"use client"
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Course } from '@/lib/data';
import { supabase } from '@/lib/supabaseClient';
import { Skeleton } from '@/components/ui/skeleton';
import { Download } from 'lucide-react';

type Props = {
  params: { slug: string };
};


export default function CourseDetailPage({ params }: Props) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCourse() {
      setLoading(true);
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('slug', params.slug)
        .single();
      
      if (error || !data) {
        console.error("Failed to fetch course:", error);
        setLoading(false);
        notFound();
      } else {
        setCourse(data);
        setLoading(false);
      }
    }
    fetchCourse();
  }, [params.slug]);


  if (loading) {
    return (
        <div className="bg-background">
             <header className="bg-secondary py-20">
                <div className="container mx-auto px-4 space-y-4">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-12 w-3/4" />
                    <Skeleton className="h-5 w-32" />
                </div>
            </header>
            <main className="container mx-auto px-4 py-12">
                <div className="max-w-3xl mx-auto space-y-4">
                    <Skeleton className="h-8 w-1/3 mb-4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
            </main>
        </div>
    );
  }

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

          {course.document_url && (
            <div className="mt-8 pt-8 border-t">
              <h3 className="text-xl font-bold font-headline mb-4">Course Document</h3>
              <Button asChild>
                <a href={course.document_url} target="_blank" rel="noopener noreferrer">
                  <Download className="mr-2 h-4 w-4" />
                  Download Document
                </a>
              </Button>
            </div>
          )}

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

    