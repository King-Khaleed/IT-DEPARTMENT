
"use client"
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// Placeholder data
const newsItems = [
  { slug: 'new-cybersecurity-initiative', title: 'New Cybersecurity Initiative Launched', date: '2023-10-26', excerpt: 'The IT Department is proud to announce a new campus-wide cybersecurity awareness program aimed at protecting our digital community.', image_url: 'https://placehold.co/800x600.png' },
  { slug: 'network-upgrade-scheduled', title: 'Campus Network Upgrade Scheduled for December', date: '2023-10-15', excerpt: 'We will be performing a significant upgrade to the campus network infrastructure over the winter break to enhance speed and reliability.', image_url: 'https://placehold.co/800x600.png' },
  { slug: 'new-e-learning-platform', title: 'Launch of New E-Learning Platform', date: '2023-09-01', excerpt: 'A new, intuitive e-learning platform is now available for all courses, offering a modern and integrated learning experience.', image_url: 'https://placehold.co/800x600.png' },
];

export default function NewsPage() {
  const loading = false; // Set to false to show placeholder data

  return (
    <div className="bg-background">
      <header className="bg-primary text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-headline">Department News</h1>
          <p className="mt-4 text-lg max-w-3xl mx-auto">
            Stay updated with the latest announcements, updates, and events from the IT Department.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({length: 3}).map((_, i) => (
                    <Card key={i} className="overflow-hidden flex flex-col">
                        <Skeleton className="h-48 w-full"/>
                        <CardContent className="p-6 flex-grow flex flex-col">
                            <Skeleton className="h-4 w-1/2 mb-4"/>
                            <Skeleton className="h-6 w-full mb-2"/>
                            <Skeleton className="h-12 w-full"/>
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : newsItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {newsItems.map((item) => (
            <Card key={item.slug} className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
              <Link href={`/news/${item.slug}`} className="block">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  data-ai-hint="technology news"
                  width={800}
                  height={600}
                  className="w-full h-48 object-cover"
                />
              </Link>
              <CardContent className="p-6 flex-grow flex flex-col">
                <div className="flex-grow">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <h2 className="text-xl font-bold font-headline mb-2">
                    <Link href={`/news/${item.slug}`} className="hover:text-primary transition-colors">
                      {item.title}
                    </Link>
                  </h2>
                  <p className="text-muted-foreground text-sm line-clamp-3">
                    {item.excerpt}
                  </p>
                </div>
                <div className="mt-4">
                  <Button asChild variant="link" className="p-0 h-auto">
                    <Link href={`/news/${item.slug}`}>Read More &rarr;</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        ) : (
            <Card className="text-center p-8">
                <p>No news items available yet. Please check back later.</p>
            </Card>
        )}
      </main>
    </div>
  );
}
