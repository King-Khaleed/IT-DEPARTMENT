
"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

// Placeholder data
const images = [
    { id: 1, src: 'https://placehold.co/600x400.png', alt: 'Students in a computer lab', hint: 'computer lab' },
    { id: 2, src: 'https://placehold.co/600x400.png', alt: 'Campus building on a sunny day', hint: 'university campus' },
    { id: 3, src: 'https://placehold.co/600x400.png', alt: 'Annual tech fair event', hint: 'university event' },
    { id: 4, src: 'https://placehold.co/600x400.png', alt: 'Networking hardware in a server room', hint: 'server room' },
    { id: 5, src: 'https://placehold.co/600x400.png', alt: 'Guest speaker giving a lecture', hint: 'university lecture' },
    { id: 6, src: 'https://placehold.co/600x400.png', alt: 'Group of students collaborating', hint: 'students studying' },
    { id: 7, src: 'https://placehold.co/600x400.png', alt: 'Library interior', hint: 'library books' },
    { id: 8, src: 'https://placehold.co/600x400.png', alt: 'Graduation ceremony', hint: 'graduation ceremony' },
];

export default function GalleryPage() {
  const loading = false; // Set to false to show placeholder data
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <div className="bg-background">
      <header className="bg-primary text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-headline">Gallery</h1>
          <p className="mt-4 text-lg max-w-3xl mx-auto">
            A visual journey through our department, campus, and events.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} className="w-full h-[250px] rounded-lg" />
                ))}
            </div>
        ) : images.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image) => (
              <Card
                key={image.id}
                className="overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group"
                onClick={() => setSelectedImage(image.src)}
              >
                <div className="aspect-w-1 aspect-h-1">
                  <Image
                    src={image.src}
                    alt={image.alt || 'Gallery image'}
                    data-ai-hint={image.hint || 'university event'}
                    width={600}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Card>
            ))}
          </div>
        ) : (
            <Card className="text-center p-8">
                <p>No images have been added to the gallery yet.</p>
            </Card>
        )}
      </main>

      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-4xl p-0 border-0 bg-transparent shadow-none">
          {selectedImage && (
            <Image
              src={selectedImage}
              alt="Enlarged gallery view"
              width={1200}
              height={800}
              className="rounded-lg w-full h-auto object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
