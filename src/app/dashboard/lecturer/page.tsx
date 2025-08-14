
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Upload, BookOpen, Trash2, Download, PlusCircle, Edit } from "lucide-react";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";


// Placeholder data
const placeholderCourses = [
    { id: 1, code: 'CS101', title: 'Introduction to Programming', materials: [{id: 1, title: 'Syllabus.pdf', url: '#'}] },
    { id: 2, code: 'IT440', title: 'Network Security', materials: [{id: 2, title: 'Lecture 1.pdf', url: '#'}, {id: 3, title: 'Lab 1.pdf', url: '#'}] },
];

export default function LecturerDashboardPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user || profile?.role !== 'lecturer') {
        router.push('/dashboard');
      } else {
        // In a real app, you would fetch lecturer-specific data here
        setLoadingData(false);
      }
    }
  }, [profile, authLoading, user, router]);
  
  if (authLoading || loadingData || !profile || profile.role !== 'lecturer') {
     return (
       <div className="space-y-6">
         <h2 className="text-3xl font-bold font-headline">Welcome!</h2>
         <div className="grid gap-6 md:grid-cols-2">
           <Card><CardContent className="p-4"><Skeleton className="h-48 w-full" /></CardContent></Card>
           <Card><CardContent className="p-4"><Skeleton className="h-48 w-full" /></CardContent></Card>
         </div>
       </div>
     );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, {profile.full_name}!</h2>
      <p className="text-muted-foreground">This is a placeholder UI. Backend functionality needs to be implemented.</p>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <BookOpen className="w-8 h-8 text-primary" />
                        <div>
                        <CardTitle>My Assigned Courses</CardTitle>
                        <CardDescription>Upload materials for your courses.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {placeholderCourses.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full">
                        {placeholderCourses.map(course => (
                            <AccordionItem value={`course-${course.id}`} key={course.id}>
                                <AccordionTrigger className="font-headline text-lg">{course.code} - {course.title}</AccordionTrigger>
                                <AccordionContent>
                                    <p className="text-muted-foreground mb-4">Use the button below to upload new materials for this course.</p>
                                    <Button><PlusCircle className="mr-2 h-4 w-4"/>Upload Material</Button>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                        </Accordion>
                    ) : (
                        <p className="text-muted-foreground text-center p-4">You are not assigned to any courses yet.</p>
                    )}
                </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Upload className="w-8 h-8 text-primary" />
                        <div>
                        <CardTitle>Manage Course Materials</CardTitle>
                        <CardDescription>View, download, or delete uploaded materials.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {placeholderCourses.flatMap(c => c.materials).length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {placeholderCourses.flatMap(c => c.materials).map(material => (
                                    <TableRow key={material.id}>
                                        <TableCell className="font-medium">{material.title}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button asChild variant="ghost" size="icon"><Link href={material.url} target="_blank"><Download className="h-4 w-4" /></Link></Button>
                                            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                            <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <p className="text-muted-foreground text-center p-4">No materials uploaded yet.</p>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
