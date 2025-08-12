
"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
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
} from "@/components/ui/select";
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
} from "@/components/ui/alert-dialog";
import {
  Users,
  Book,
  FileText,
  PlusCircle,
  Upload,
  Download,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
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

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  const docFileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseLecturer, setNewCourseLecturer] = useState("");
  const [newDocTitle, setNewDocTitle] = useState("");
  const [newDocType, setNewDocType] = useState<"newsletter" | "timetable" | "">(
    ""
  );
  const [newDocFile, setNewDocFile] = useState<File | null>(null);

  useEffect(() => {
    if (!authLoading && profile?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    if (!authLoading && profile?.role === 'admin') {
      const fetchAdminData = async () => {
        setLoading(true);
        try {
          // Note: These fetches rely on RLS policies in Supabase being set correctly
          // for the 'admin' role to have read access.
          const [usersRes, coursesRes, documentsRes, lecturersRes] = await Promise.all([
            supabase.from("profiles").select("*"),
            supabase.from("courses").select("*, lecturer:lecturer_id (full_name)"),
            supabase.from("documents").select("*"),
            supabase.from("profiles").select("id, full_name").eq("role", "lecturer")
          ]);

          if (usersRes.error) throw usersRes.error;
          if (coursesRes.error) throw coursesRes.error;
          if (documentsRes.error) throw documentsRes.error;
          if (lecturersRes.error) throw lecturersRes.error;
          
          setUsers(usersRes.data || []);
          const formattedCourses = (coursesRes.data || []).map((c: any) => ({
             ...c,
             lecturerName: c.lecturer?.full_name || "Unassigned",
          }));
          setCourses(formattedCourses as Course[]);
          setDocuments(documentsRes.data || []);
          setLecturers(lecturersRes.data || []);

        } catch (error: any) {
          console.error("Error fetching admin data:", error);
          toast({
            title: "Error Fetching Data",
            description: "Could not load admin data. Ensure RLS policies are correct.",
            variant: "destructive",
          });
        } finally {
          setLoading(false);
        }
      };
      fetchAdminData();
    }
  }, [authLoading, profile, router, toast]);

  const handleRoleChange = async (
    userId: string,
    newRole: UserProfile["role"]
  ) => {
    // This requires a server-side function with admin privileges
    // to change user roles securely. This client-side call will likely fail.
    toast({
        title: "Security Note",
        description: "Changing user roles requires a secure server function. This feature is a placeholder."
    });
  };

  const handleDeleteUser = async (userId: string) => {
    toast({
      title: "Note",
      description:
        "User deletion requires a secure server-side function and is disabled in this demo.",
    });
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseCode || !newCourseTitle) {
      toast({
        title: "Missing Information",
        description: "Please fill out Course Code and Title.",
        variant: "destructive",
      });
      return;
    }
    try {
      const { data, error } = await supabase
        .from("courses")
        .insert({
          code: newCourseCode,
          title: newCourseTitle,
          lecturer_id: newCourseLecturer || null,
          slug: newCourseCode.toLowerCase().replace(/\s+/g, "-"),
          credits: 3, // Default value
          description: "Default course description.",
          fullDescription: "<p>Default full course description.</p>",
        })
        .select(
          `
          *,
          lecturer:profiles (full_name)
        `
        )
        .single();

      if (error) throw error;
      const lecturerName = (data as any)?.lecturer?.full_name || "Unassigned";

      setCourses((prev) => [...prev, { ...data, lecturerName }]);
      toast({ title: "Success!", description: "New course has been added." });
      setNewCourseCode("");
      setNewCourseTitle("");
      setNewCourseLecturer("");
    } catch (error: any) {
      toast({
        title: "Failed to Add Course",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    try {
      const { error } = await supabase.from("courses").delete().eq("id", courseId);
      if (error) throw error;
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      toast({
        title: "Course Deleted",
        description: "The course has been removed.",
      });
    } catch (error: any) {
      toast({
        title: "Deletion Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle || !newDocType || !newDocFile) {
      toast({
        title: "Missing Information",
        description: "Please provide a title, type, and file.",
        variant: "destructive",
      });
      return;
    }

    try {
      const fileExt = newDocFile.name.split(".").pop();
      const filePath = `${newDocType}/${newDocTitle.replace(
        /\s+/g,
        "-"
      )}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, newDocFile);
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("documents").getPublicUrl(filePath);

      const { data, error: insertError } = await supabase
        .from("documents")
        .insert({
          title: newDocTitle,
          type: newDocType,
          url: publicUrl,
          date: new Date().toISOString(),
          version: "1.0", // default version
        })
        .select()
        .single();
      if (insertError) throw insertError;

      setDocuments((prev) => [data, ...prev]);
      toast({
        title: "Upload Successful",
        description: "Document has been uploaded.",
      });
      setNewDocTitle("");
      setNewDocType(null as any);
      setNewDocFile(null);
      if (docFileInputRef.current) docFileInputRef.current.value = "";
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteDocument = async (doc: Document) => {
    try {
      const filePath = doc.url.split("/documents/")[1];
      if (!filePath) throw new Error("Invalid file path in URL");
      const { error: storageError } = await supabase.storage
        .from("documents")
        .remove([filePath]);
      if (storageError) throw storageError;

      const { error: dbError } = await supabase
        .from("documents")
        .delete()
        .eq("id", doc.id);
      if (dbError) throw dbError;

      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      toast({
        title: "Document Deleted",
        description: "The document has been removed.",
      });
    } catch (error: any) {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (authLoading || loading) {
    return (
        <div className="space-y-4 mt-6">
            <div className="flex justify-between items-center">
                <Skeleton className="h-10 w-1/4" />
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-32 w-full" />
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Admin Dashboard</h2>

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
                  <CardDescription>
                    View, edit roles for, and remove users from the system.
                  </CardDescription>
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
                  {users.length > 0 ? (
                    users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.full_name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Select
                            value={user.role}
                            onValueChange={(newRole: UserProfile["role"]) =>
                              handleRoleChange(user.id, newRole)
                            }
                          >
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
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will
                                  permanently delete the user's account and
                                  associated data. (Functionality disabled in demo)
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="bg-destructive hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
                        No users found.
                      </TableCell>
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
              <div className="flex items-center gap-4">
                <Book className="w-8 h-8 text-primary" />
                <div>
                  <CardTitle>Course Management</CardTitle>
                  <CardDescription>
                    Add, edit, or remove university courses.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleAddCourse}
                className="p-4 mb-6 border rounded-lg grid sm:grid-cols-3 gap-4 items-end"
              >
                <div className="space-y-2">
                  <label>Course Code</label>
                  <Input
                    placeholder="e.g. CS101"
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label>Course Title</label>
                  <Input
                    placeholder="e.g. Intro to Programming"
                    value={newCourseTitle}
                    onChange={(e) => setNewCourseTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label>Assign Lecturer</label>
                  <Select
                    onValueChange={setNewCourseLecturer}
                    value={newCourseLecturer}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a lecturer" />
                    </SelectTrigger>
                    <SelectContent>
                      {lecturers.map((l) => (
                        <SelectItem key={l.id} value={l.id}>
                          {l.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="sm:col-span-3">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New Course
                </Button>
              </form>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Lecturer</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell>{course.code}</TableCell>
                      <TableCell className="font-medium">{course.title}</TableCell>
                      <TableCell>
                        {(course as any).lecturerName || "Unassigned"}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete this course?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently remove the course. This
                                cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteCourse(course.id!)}
                                className="bg-destructive hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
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
              <div className="flex items-center gap-4">
                <FileText className="w-8 h-8 text-primary" />
                <div>
                  <CardTitle>Document Management</CardTitle>
                  <CardDescription>
                    Upload and manage newsletters and timetables.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleUploadDocument}
                className="p-4 mb-6 border rounded-lg grid sm:grid-cols-3 gap-4 items-end"
              >
                <div className="space-y-2">
                  <label>Document Title</label>
                  <Input
                    placeholder="e.g. Fall 2024 Timetable"
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label>Document Type</label>
                  <Select
                    onValueChange={(v: "newsletter" | "timetable") =>
                      setNewDocType(v)
                    }
                    value={newDocType}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newsletter">Newsletter</SelectItem>
                      <SelectItem value="timetable">Timetable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label>File (PDF only)</label>
                  <Input
                    ref={docFileInputRef}
                    type="file"
                    accept="application/pdf"
                    onChange={(e) =>
                      setNewDocFile(e.target.files ? e.target.files[0] : null)
                    }
                  />
                </div>
                <Button type="submit" className="sm:col-span-3">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Document
                </Button>
              </form>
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
                  {documents.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">{doc.title}</TableCell>
                      <TableCell className="capitalize">{doc.type}</TableCell>
                      <TableCell>
                        {new Date(doc.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={doc.url} target="_blank">
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete this document?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently remove the document. This
                                cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteDocument(doc)}
                                className="bg-destructive hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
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
