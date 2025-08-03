import { newsItems } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Calendar, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type Props = {
  params: { slug: string };
};

export async function generateStaticParams() {
  return newsItems.map((item) => ({
    slug: item.slug,
  }));
}

export default function NewsArticlePage({ params }: Props) {
  const article = newsItems.find((item) => item.slug === params.slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="bg-background">
      <header className="relative h-[40vh] min-h-[300px] w-full">
        <Image
          src={article.imageUrl}
          alt={article.title}
          data-ai-hint="technology news"
          layout="fill"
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
