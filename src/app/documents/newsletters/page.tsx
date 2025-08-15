
"use client"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Document } from "@/lib/data";


export default function NewslettersPage() {
  const [newsletters, setNewsletters] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNewsletters() {
        setLoading(true);
        const { data, error } = await supabase
            .from('documents')
            .select('*')
            .eq('type', 'newsletter')
            .order('date', { ascending: false });

        if (error) {
            console.error("Error fetching newsletters:", error);
        } else {
            setNewsletters(data);
        }
        setLoading(false);
    }
    fetchNewsletters();
  }, []);

  return (
    <div className="bg-background">
      <header className="bg-secondary py-20">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold font-headline">Newsletters</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-3xl">
            Browse our archive of IT department newsletters for insights and updates.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Newsletter Archive</CardTitle>
            <CardDescription>All published newsletters are available for download.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
                <div className="space-y-2 p-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            ) : newsletters.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50%]">Title</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead className="text-right">Download</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {newsletters.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                      <TableCell>{item.version}</TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="icon">
                          <a href={item.url} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download</span>
                          </a>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
                <div className="text-center p-8">
                    <p>No newsletters have been published yet.</p>
                </div>
            )}
          </CardContent>
        </Card>
        <div className="mt-8">
            <Button asChild variant="outline">
                <Link href="/documents">&larr; Back to Documents Hub</Link>
            </Button>
        </div>
      </main>
    </div>
  );
}
