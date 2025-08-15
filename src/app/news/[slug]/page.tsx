
"use client"
import Image from 'next/image';
import { Calendar, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import type { NewsItem } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

export default function NewsArticlePage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [article, setArticle] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    
    async function fetchArticle() {
      const { data, error } = await supabase
        .from('news_items')
        .select('*')
        .eq('slug', slug)
        .single();
      
      if (error || !data) {
        setLoading(false);
        notFound();
      } else {
        setArticle(data);
        setLoading(false);
      }
    }

    fetchArticle();
  }, [slug]);

  if (loading) {
    return (
        <div className="bg-background">
             <header className="relative h-[40vh] min-h-[300px] w-full bg-secondary">
                <div className="container mx-auto px-4 h-full flex flex-col justify-end pb-12 relative z-10">
                    <Skeleton className="h-12 w-3/4 mb-4" />
                    <Skeleton className="h-6 w-1/2" />
                </div>
             </header>
             <main className="container mx-auto px-4 py-12">
                <div className="max-w-3xl mx-auto space-y-4">
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-6 w-5/6" />
                </div>
             </main>
        </div>
    );
  }

  if (!article) {
    return notFound();
  }

  return (
    <div className="bg-background">
      <header className="relative w-full py-20 bg-secondary">
         {article.image_url && (
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              style={{objectFit: 'cover'}}
              className="absolute inset-0 w-full h-full opacity-20"
            />
          )}
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-bold font-headline">{article.title}</h1>
          <div className="mt-4 flex items-center justify-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>{new Date(article.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              <Badge variant="outline">Announcement</Badge>
            </div>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <article 
            className="prose dark:prose-invert max-w-none prose-p:text-muted-foreground prose-headings:font-headline"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
          <div className="mt-12 pt-8 border-t">
            <Button asChild>
                <Link href="/news"> &larr; Back to News</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
