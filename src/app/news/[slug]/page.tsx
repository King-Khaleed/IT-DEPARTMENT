
"use client"
import Image from 'next/image';
import { Calendar, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { notFound } from 'next/navigation';

type Props = {
  params: { slug: string };
};

// Placeholder for a single article
const article = {
    title: 'New Cybersecurity Initiative Launched',
    date: '2023-10-26',
    content: '<p>The IT Department is proud to announce a new campus-wide cybersecurity awareness program aimed at protecting our digital community. This initiative, named "SecureU", will include a series of workshops, online training modules, and phishing simulations throughout the academic year.</p><p>Our goal is to empower every student, faculty, and staff member with the knowledge to identify and avoid cyber threats. "In today\'s digital age, cybersecurity is a shared responsibility," said Dr. Evelyn Reed, Head of the IT Department. "The SecureU program is a critical step in building a more resilient and secure campus network."</p><p>The program kicks off next month with a keynote address from a leading cybersecurity expert. All university members are encouraged to participate.</p>',
    image_url: 'https://placehold.co/1200x400.png',
};

export default function NewsArticlePage({ params }: Props) {
  // In a real app, you would fetch article data based on params.slug
  // If no article is found, you would call notFound().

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
          style={{objectFit: "cover"}}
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
