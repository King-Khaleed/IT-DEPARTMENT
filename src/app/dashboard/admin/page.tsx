
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import { Users, Edit, Trash2, Book, FileText, PlusCircle } from "lucide-react";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Course, Document } from "@/lib/data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  role: 'student' | 'lecturer' | 'admin';
};

export default function AdminDashboardPage() {
  const { profile, loading: authLoading, user: currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);

  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [usersRes, coursesRes, documentsRes] = await Promise.all([
          supabase.from('profiles').select('*'),
          supabase.from('courses').select('*'),
          supabase.from('documents').select('*')
      ]);

      if (usersRes.error) throw usersRes.error;
      if (coursesRes.error) throw coursesRes.error;
      if (documentsRes.error) throw documentsRes.error;
      
      setUsers(usersRes.data.filter(u => u.role !== 'owner') || []);
      setCourses(coursesRes.data || []);
      setDocuments(documentsRes.data || []);

    } catch (error: any) {
      toast({ title: "Error fetching data", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (profile?.role !== 'admin') {
        router.push('/dashboard');
      } else {
        fetchAllData();
      }
    }
  }, [profile, authLoading, router]);

  const handleRoleChange = async (userId: string, newRole: UserProfile['role']) => {
    // If admin is changing their own role
    if (currentUser?.id === userId && newRole !== 'admin') {
        router.push('/dashboard'); // Redirect to the generic dashboard, which will handle the final redirect.
    }

    try {
        const { error } = await supabase
            .from('profiles')
            .update({ role: newRole })
            .eq('id', userId);
        if (error) throw error;

        toast({ title: "Success", description: "User role updated successfully." });
        // Refresh the list to show the new role
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (error: any) {
        toast({ title: "Update failed", description: error.message, variant: "destructive" });
    }
  };
  
  const handleDeleteUser = async (userId: string) => {
    toast({ title: "Note", description: "User deletion requires a secure server-side function and is disabled in this demo." });
    console.log("Attempted to delete user:", userId);
  }

  if (authLoading || loading || profile?.role !== 'admin') {
     return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold font-headline">Admin Dashboard</h2>
            <Skeleton className="w-full h-64" />
        </div>
     );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, {profile.fullName}</h2>
      
      <Tabs defaultValue="users">
          <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="users">Manage Users</TabsTrigger>
              <TabsTrigger value="courses">Manage Courses</TabsTrigger>
              <TabsTrigger value="documents">Manage Documents</TabsTrigger>
          </TabsList>
          <TabsContent value="users" className="mt-4">
            <Card>
                <CardHeader>
                <div className="flex items-center gap-4">
                    <Users className="w-8 h-8 text-primary" />
                    <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>View, edit roles for, and remove users from the system.</CardDescription>
                    </div>
                </div>
                </CardHeader>
                <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {users.length > 0 ? users.map((user) => (
                        <TableRow key={user.id}>
                        <TableCell>{user.full_name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                            <Select value={user.role} onValueChange={(newRole: UserProfile['role']) => handleRoleChange(user.id, newRole)}>
                                <SelectTrigger className="w-[120px]">
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="student">Student</SelectItem>
                                    <SelectItem value="lecturer">Lecturer</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </TableCell>
                        <TableCell className="text-right">
                            <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                <Trash2 className="w-4 h-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the user's account and associated data.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteUser(user.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                            </AlertDialog>
                        </TableCell>
                        </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center">No users found.</TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="courses" className="mt-4">
              <Card>
                  <CardHeader>
                      <div className="flex justify-between items-center">
                          <div className="flex items-center gap-4">
                            <Book className="w-8 h-8 text-primary" />
                            <div>
                                <CardTitle>Course Management</CardTitle>
                                <CardDescription>Add, edit, or remove university courses.</CardDescription>
                            </div>
                          </div>
                          <Button><PlusCircle className="mr-2 h-4 w-4"/>Add New Course</Button>
                      </div>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Code</TableHead>
                                  <TableHead>Title</TableHead>
                                  <TableHead>Credits</TableHead>
                                  <TableHead className="text-right">Actions</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {courses.map(course => (
                                  <TableRow key={course.slug}>
                                      <TableCell>{course.code}</TableCell>
                                      <TableCell className="font-medium">{course.title}</TableCell>
                                      <TableCell>{course.credits}</TableCell>
                                      <TableCell className="text-right space-x-2">
                                          <Button variant="outline" size="sm"><Edit className="mr-2 h-4 w-4"/>Edit</Button>
                                          <Button variant="destructive" size="sm"><Trash2 className="mr-2 h-4 w-4"/>Delete</Button>
                                      </TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>
          </TabsContent>
          <TabsContent value="documents" className="mt-4">
              <Card>
                  <CardHeader>
                      <div className="flex justify-between items-center">
                          <div className="flex items-center gap-4">
                            <FileText className="w-8 h-8 text-primary" />
                            <div>
                                <CardTitle>Document Management</CardTitle>
                                <CardDescription>Upload and manage newsletters and timetables.</CardDescription>
                            </div>
                          </div>
                          <Button><PlusCircle className="mr-2 h-4 w-4"/>Upload Document</Button>
                      </div>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Title</TableHead>
                                  <TableHead>Type</TableHead>
                                  <TableHead>Date</TableHead>
                                  <TableHead className="text-right">Actions</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {documents.map(doc => (
                                  <TableRow key={doc.id}>
                                      <TableCell className="font-medium">{doc.title}</TableCell>
                                      <TableCell className="capitalize">{doc.type}</TableCell>
                                      <TableCell>{new Date(doc.date).toLocaleDateString()}</TableCell>
                                      <TableCell className="text-right space-x-2">
                                          <Button variant="outline" size="sm"><Edit className="mr-2 h-4 w-4"/>Edit</Button>
                                          <Button variant="destructive" size="sm"><Trash2 className="mr-2 h-4 w-4"/>Delete</Button>
                                      </TableCell>
                                  </TableRow>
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
