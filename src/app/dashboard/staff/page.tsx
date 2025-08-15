
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Book, FileText, Settings, Newspaper, Image as ImageIcon, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/authContext";

import { CourseManager } from "./CourseManager";
import { NewsManager } from "./NewsManager";
import { DocumentManager } from "./DocumentManager";
import { GalleryManager } from "./GalleryManager";
import { EnrollmentManager } from "./EnrollmentManager";

export default function StaffDashboardPage() {
  const router = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!authLoading && profile?.role !== 'staff') {
      router.push('/dashboard');
    }
  }, [authLoading, profile, router]);

  if (authLoading || loading || !profile) {
    return (
      <div className="space-y-4 mt-6">
        <div className="flex justify-between items-center">
            <Skeleton className="h-12 w-1/3" />
            <Skeleton className="h-10 w-48" />
        </div>
        <Skeleton className="h-10 w-full" />
        <Card>
          <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
          <CardContent><Skeleton className="h-48 w-full" /></CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
            <div>
                <h2 className="text-3xl font-bold font-headline">Staff Dashboard</h2>
                <p className="text-muted-foreground">Manage site content, courses, and users.</p>
            </div>
        </div>
      
      <Tabs defaultValue="courses">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="courses"><Book className="mr-2 h-4 w-4"/>Courses</TabsTrigger>
          <TabsTrigger value="enrollments"><UserCheck className="mr-2 h-4 w-4"/>Enrollments</TabsTrigger>
          <TabsTrigger value="news"><Newspaper className="mr-2 h-4 w-4"/>News</TabsTrigger>
          <TabsTrigger value="documents"><FileText className="mr-2 h-4 w-4"/>Documents</TabsTrigger>
          <TabsTrigger value="gallery"><ImageIcon className="mr-2 h-4 w-4"/>Gallery</TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="mt-4">
          <CourseManager />
        </TabsContent>

        <TabsContent value="enrollments" className="mt-4">
          <EnrollmentManager />
        </TabsContent>

        <TabsContent value="news" className="mt-4">
          <NewsManager />
        </TabsContent>

         <TabsContent value="documents" className="mt-4">
          <DocumentManager />
        </TabsContent>
        
        <TabsContent value="gallery" className="mt-4">
          <GalleryManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}
