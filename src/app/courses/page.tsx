
"use client"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import Link from 'next/link';
import { Button } from '@/components/ui/button';

// Placeholder data
const courses = [
  { slug: 'intro-to-programming', code: 'CS101', credits: 3, title: 'Introduction to Programming', description: 'A foundational course on the principles of programming using Python. No prior experience required.' },
  { slug: 'data-structures', code: 'CS201', credits: 3, title: 'Data Structures', description: 'An in-depth study of fundamental data structures, including lists, stacks, queues, trees, and graphs.' },
  { slug: 'database-systems', code: 'IT350', credits: 3, title: 'Database Systems', description: 'Covers the design, implementation, and management of relational database systems and SQL.' },
  { slug: 'network-security', code: 'IT440', credits: 3, title: 'Network Security', description: 'Explore the principles of network security, including cryptography, firewalls, and intrusion detection systems.' },
];

export default function CoursesPage() {
  const loading = false; // Set to false to show placeholder data

  return (
    <div className="bg-background">
      <header className="bg-primary text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-headline">Our Courses</h1>
          <p className="mt-4 text-lg max-w-3xl mx-auto">
            Explore the range of courses offered by the IT Department to equip you with the skills for the future.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        {loading ? (
          <p>Loading courses...</p>
        ) : courses.length > 0 ? (
        <div className="space-y-8">
          {courses.map((course) => (
             <Card key={course.slug} className="shadow-lg hover:shadow-xl transition-shadow duration-300">
               <CardHeader>
                 <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-2xl font-headline">{course.title}</CardTitle>
                        <CardDescription>{course.code} | {course.credits} Credits</CardDescription>
                    </div>
                    <Button asChild className="ml-4 hidden sm:inline-flex">
                        <Link href={`/courses/${course.slug}`}>View Details</Link>
                    </Button>
                 </div>
               </CardHeader>
               <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="item-1">
                    <AccordionTrigger>Course Description</AccordionTrigger>
                    <AccordionContent>
                      <p className="text-muted-foreground">{course.description}</p>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                <Button asChild variant="outline" className="mt-4 w-full sm:hidden">
                    <Link href={`/courses/${course.slug}`}>View Details</Link>
                </Button>
               </CardContent>
             </Card>
          ))}
        </div>
        ) : (
            <Card className="text-center p-8">
                <p>No courses available yet. Please check back later.</p>
            </Card>
        )}
      </main>
    </div>
  );
}
