
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Users, Book, FileText, PlusCircle, Upload, Download, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Course, Document } from "@/lib/data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserProfile, Lecturer } from "./page";
import { useAuth } from "@/contexts/authContext";

export default function AdminDashboardClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);

  // Placeholder data
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  
  useEffect(() => {
    // This is where you would fetch real data from Supabase
    // For now, we will use placeholder data after a short delay
    const timer = setTimeout(() => {
        setUsers([
            { id: '1', full_name: 'Admin User', email: 'admin@example.com', role: 'admin' },
            { id: '2', full_name: 'Lecturer User', email: 'lecturer@example.com', role: 'lecturer' },
            { id: '3', full_name: 'Student User', email: 'student@example.com', role: 'student' },
        ]);
        setCourses([
            { id: 1, title: 'Intro to Programming', code: 'CS101', slug: 'cs101', credits: 3, description: '', fullDescription: '', lecturerName: 'Lecturer User' },
        ]);
        setDocuments([
            { id: 1, title: 'Fall Newsletter', type: 'newsletter', date: new Date().toISOString(), url: '#', version: '1.0' },
        ]);
        setLecturers([
            { id: '2', full_name: 'Lecturer User' },
        ]);
        setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);


  useEffect(() => {
    if (!authLoading && profile?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [authLoading, profile, router]);

  if (authLoading || loading) {
    return (
      <div className="space-y-4 mt-6">
        <h2 className="text-3xl font-bold font-headline">Admin Dashboard</h2>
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
      <h2 className="text-3xl font-bold font-headline">Admin Dashboard</h2>
      <p className="text-muted-foreground">This is a placeholder UI. Backend functionality needs to be implemented.</p>

      <Tabs defaultValue="users">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users">Manage Users</TabsTrigger>
          <TabsTrigger value="courses">Manage Courses</TabsTrigger>
          <TabsTrigger value="documents">Manage Documents</TabsTrigger>
        </TabsList>
        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader><CardTitle>User Management</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead></TableRow></TableHeader>
                <TableBody>
                  {users.map(user => (
                    <TableRow key={user.id}><TableCell>{user.full_name}</TableCell><TableCell>{user.email}</TableCell><TableCell>{user.role}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
         <TabsContent value="courses" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Course Management</CardTitle></CardHeader>
            <CardContent>
               <Table>
                <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Title</TableHead><TableHead>Lecturer</TableHead></TableRow></TableHeader>
                <TableBody>
                  {courses.map(course => (
                    <TableRow key={course.id}><TableCell>{course.code}</TableCell><TableCell>{course.title}</TableCell><TableCell>{course.lecturerName}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
         <TabsContent value="documents" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Document Management</CardTitle></CardHeader>
            <CardContent>
               <Table>
                <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Type</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                <TableBody>
                  {documents.map(doc => (
                    <TableRow key={doc.id}><TableCell>{doc.title}</TableCell><TableCell>{doc.type}</TableCell><TableCell>{new Date(doc.date).toLocaleDateString()}</TableCell></TableRow>
))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
