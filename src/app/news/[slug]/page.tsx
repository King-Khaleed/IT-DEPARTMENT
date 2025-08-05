
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Calendar, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabaseClient';
import { NewsItem } from '@/lib/data';

type Props = {
  params: { slug: string };
};

export async function generateStaticParams() {
  try {
    const { data: newsItems, error } = await supabase.from('news_items').select('slug');
    if (error || !newsItems) return [];
    return newsItems.map((item) => ({
        slug: item.slug,
    }));
  } catch(error) {
    return [];
  }
}

async function getArticle(slug: string): Promise<NewsItem | null> {
    try {
        const { data, error } = await supabase
            .from('news_items')
            .select('*')
            .eq('slug', slug)
            .single();
        
        if (error) {
            console.error('Error fetching article:', error);
            return null;
        }
        return data;
    } catch (error) {
        console.error('Error in getArticle:', error);
        return null;
    }
}

export default async function NewsArticlePage({ params }: Props) {
  const article = await getArticle(params.slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="bg-background">
      <header className="relative h-[40vh] min-h-[300px] w-full">
        <Image
          src={article.image_url}
          alt={article.title}
          data-ai-hint="technology news"
          fill={true}
          objectFit="cover"
          className="absolute z-0 opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        <div className="container mx-auto px-4 h-full flex flex-col justify-end pb-12 relative z-10">
          <h1 className="text-4xl md:text-5xl font-bold font-headline">{article.title}</h1>
          <div className="mt-4 flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>{new Date(article.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              <Badge variant="secondary">Announcement</Badge>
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

    