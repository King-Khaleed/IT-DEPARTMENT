
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Book, FileText, PlusCircle, Upload, Download, Trash2, Edit, Settings, Newspaper, Image as ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/authContext";

export default function StaffDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This is where you would fetch real data from Supabase
    // For now, we will use placeholder data after a short delay
    const timer = setTimeout(() => {
        setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);


  useEffect(() => {
    if (!authLoading && profile?.role !== 'staff') {
      router.push('/dashboard');
    }
  }, [authLoading, profile, router]);

  if (authLoading || loading) {
    return (
      <div className="space-y-4 mt-6">
        <h2 className="text-3xl font-bold font-headline">Staff Dashboard</h2>
        <Skeleton className="h-10 w-full" />
        <Card>
          <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
          <CardContent><Skeleton className="h-32 w-full" /></CardContent>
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
            <Button disabled><Settings className="mr-2"/>Manage Site Config</Button>
        </div>
      
      <p className="text-muted-foreground">This is a placeholder UI. Backend functionality needs to be implemented for these management panels.</p>

      <Tabs defaultValue="courses">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="courses"><Book className="mr-2"/>Courses</TabsTrigger>
          <TabsTrigger value="news"><Newspaper className="mr-2"/>News</TabsTrigger>
          <TabsTrigger value="documents"><FileText className="mr-2"/>Documents</TabsTrigger>
          <TabsTrigger value="gallery"><ImageIcon className="mr-2"/>Gallery</TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="mt-4">
          <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>Course Management</CardTitle>
                    <Button disabled><PlusCircle className="mr-2"/>Add New Course</Button>
                </div>
            </CardHeader>
            <CardContent>
               <p className="text-center text-muted-foreground p-8">Course management UI to be implemented here.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="news" className="mt-4">
          <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>News Management</CardTitle>
                    <Button disabled><PlusCircle className="mr-2"/>Add News Article</Button>
                </div>
            </CardHeader>
            <CardContent>
               <p className="text-center text-muted-foreground p-8">News management UI to be implemented here.</p>
            </CardContent>
          </Card>
        </TabsContent>

         <TabsContent value="documents" className="mt-4">
          <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>Document Management</CardTitle>
                    <Button disabled><Upload className="mr-2"/>Upload Document</Button>
                </div>
            </CardHeader>
            <CardContent>
               <p className="text-center text-muted-foreground p-8">Document management UI to be implemented here.</p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="gallery" className="mt-4">
          <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>Gallery Management</CardTitle>
                    <Button disabled><Upload className="mr-2"/>Upload Image</Button>
                </div>
            </CardHeader>
            <CardContent>
               <p className="text-center text-muted-foreground p-8">Gallery management UI to be implemented here.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
