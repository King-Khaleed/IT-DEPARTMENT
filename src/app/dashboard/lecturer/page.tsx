
"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Upload, BookOpen } from "lucide-react";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function LecturerDashboardPage() {
  const { profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && profile?.role !== 'lecturer') {
      router.push('/dashboard');
    }
  }, [profile, loading, router]);

  if (loading || !profile || profile.role !== 'lecturer') {
     return (
       <div className="space-y-6">
         <Skeleton className="h-8 w-1/2" />
         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
           <Skeleton className="h-24 w-full" />
           <Skeleton className="h-24 w-full" />
         </div>
       </div>
     );
  }
  
  const lecturerActions = [
    { title: "Upload Course Materials", description: "Share documents and resources.", icon: <Upload className="w-8 h-8 text-primary" /> },
    { title: "View Assigned Courses", description: "See your teaching schedule.", icon: <BookOpen className="w-8 h-8 text-primary" /> },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, {profile.fullName}!</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {lecturerActions.map((action) => (
          <Card key={action.title} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center gap-4">
              {action.icon}
              <div>
                <CardTitle>{action.title}</CardTitle>
                <CardDescription>{action.description}</CardDescription>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
