
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Book, Download, AlertCircle, User } from "lucide-react";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/supabaseClient";
import { Course, CourseMaterial } from "@/lib/data";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface EnrolledCourse extends Course {
  course_materials: CourseMaterial[];
  profiles: { full_name: string } | null;
}

export default function StudentDashboardPage() {
  const { profile, loading: authLoading, user } = useAuth();
  const router = useRouter();
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!authLoading && user && profile?.role === 'student') {
        const fetchEnrolledCourses = async () => {
          setLoadingData(true);
          try {
            // This query assumes a 'student_enrollments' table exists with user_id and course_id columns.
            // It fetches the course details for each enrollment.
            const { data, error } = await supabase
              .from('student_enrollments')
              .select(`
                courses (
                  *,
                  course_materials (*),
                  profiles (full_name)
                )
              `)
              .eq('user_id', user.id);
      
            if (error) {
              if (error.code === '42P01') { // table does not exist
                   console.warn("Warning: 'student_enrollments' table not found. Please create it to see student courses. It should have a 'user_id' (FK to auth.users) and 'course_id' (FK to public.courses).");
              } else {
                  console.error("Error fetching enrolled courses:", error);
              }
              setEnrolledCourses([]);
            } else {
              // The data is nested, so we need to extract the course details.
              // We also filter out any null entries that might occur from failed joins.
              const courses = data.map(item => item.courses).filter(Boolean) as EnrolledCourse[];
              setEnrolledCourses(courses);
            }
          } catch (e) {
            console.error(e);
            setEnrolledCourses([]);
          } finally {
            setLoadingData(false);
          }
        };
      fetchEnrolledCourses();
    } else if (!authLoading && (!user || profile?.role !== 'student')) {
      router.push('/dashboard');
    }
  }, [profile, authLoading, user, router]);


  if (authLoading || loadingData || !profile || profile.role !== 'student') {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-bold font-headline">Welcome!</h2>
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, {profile.full_name}!</h2>
      
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Book className="w-8 h-8 text-primary" />
            <div>
              <CardTitle>My Enrolled Courses</CardTitle>
              <CardDescription>Access your course materials and details here.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {enrolledCourses.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {enrolledCourses.map(course => (
                <AccordionItem value={`course-${course.id}`} key={course.id}>
                  <AccordionTrigger className="text-lg font-headline hover:no-underline">
                    <div className="flex-grow text-left">
                        <p>{course.code} - {course.title}</p>
                        <div className="flex items-center gap-4 text-sm font-normal text-muted-foreground mt-1">
                          <span>{course.credits} Credits</span>
                          {course.profiles?.full_name && (
                            <>
                            <span className="text-xs">&bull;</span>
                            <div className="flex items-center gap-1.5">
                                <User className="h-3.5 w-3.5" />
                                <span>{course.profiles.full_name}</span>
                            </div>
                            </>
                          )}
                        </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="mb-4 text-muted-foreground">{course.description}</p>
                    <h4 className="font-semibold mb-2 text-md">Course Materials</h4>
                    {course.course_materials && course.course_materials.length > 0 ? (
                      <ul className="space-y-2">
                        {course.course_materials.map(material => (
                           <li key={material.id} className="flex items-center justify-between p-3 rounded-md bg-secondary border">
                             <span className="font-medium">{material.title}</span>
                             <Button asChild variant="outline" size="sm">
                               <Link href={material.file_url} target="_blank" rel="noopener noreferrer">
                                 <Download className="mr-2 h-4 w-4" />
                                 Download
                               </Link>
                             </Button>
                           </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-center text-muted-foreground bg-secondary p-4 rounded-md">No materials uploaded for this course yet.</p>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
             <div className="text-center p-8 border-2 border-dashed rounded-lg">
                <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No Courses Found</h3>
                <p className="mt-1 text-sm text-muted-foreground">You are not currently enrolled in any courses.</p>
                <Button asChild className="mt-6">
                    <Link href="/courses">Browse Courses</Link>
                </Button>
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
