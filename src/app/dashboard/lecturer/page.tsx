
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Upload, BookOpen, Trash2, Download, PlusCircle } from "lucide-react";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Course, CourseMaterial } from "@/lib/data";
import { courses as mockCourses, courseMaterials as mockMaterials } from "@/lib/data";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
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

export default function LecturerDashboardPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [loadingData, setLoadingData] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);

  // State for upload form
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchLecturerData = async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      // Fetch assigned courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select('*')
        .eq('lecturer_id', user.id);
      
      if (coursesError) {
        console.error("Error fetching courses:", coursesError);
        toast({ title: "Failed to load courses", description: "Displaying mock data.", variant: "destructive" });
        setCourses(mockCourses.slice(0, 1));
      } else {
        setCourses(coursesData || []);
      }

      // Fetch materials for those courses
      const { data: materialsData, error: materialsError } = await supabase
        .from('course_materials')
        .select('*, courses(title)')
        .eq('lecturer_id', user.id);
      
      if (materialsError) {
        console.error("Error fetching materials:", materialsError);
        toast({ title: "Failed to load materials", description: "Displaying mock data.", variant: "destructive" });
        setMaterials(mockMaterials);
      } else {
        setMaterials(materialsData || []);
      }

    } catch (error: any) {
      toast({ title: "Error", description: "Could not fetch dashboard data.", variant: "destructive" });
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (profile?.role !== 'lecturer') {
        router.push('/dashboard');
      } else {
        fetchLecturerData();
      }
    }
  }, [profile, authLoading, user, router]);

  const handleMaterialUpload = async (e: React.FormEvent, courseId: number) => {
    e.preventDefault();
    if (!materialFile || !materialTitle || !user) {
        toast({ title: "Missing information", description: "Please provide a title and select a file.", variant: "destructive" });
        return;
    }

    try {
        const fileExt = materialFile.name.split('.').pop();
        const filePath = `materials/${courseId}/${materialTitle.replace(/\s+/g, '-')}-${Date.now()}.${fileExt}`;
        
        // 1. Upload file
        const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, materialFile);
        if (uploadError) throw uploadError;

        // 2. Get public URL
        const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(filePath);

        // 3. Insert record into DB
        const { data, error: insertError } = await supabase.from('course_materials').insert({
            course_id: courseId,
            title: materialTitle,
            file_url: publicUrl,
            file_path: filePath,
            lecturer_id: user.id
        }).select('*, courses(title)').single();
        if (insertError) throw insertError;

        setMaterials(prev => [...prev, data]);
        toast({ title: "Upload Successful!", description: `${materialTitle} has been uploaded.` });

        // Reset form
        setMaterialTitle('');
        setMaterialFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";

    } catch (error: any) {
        toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    }
  }

  const handleDeleteMaterial = async (material: CourseMaterial) => {
    try {
        // 1. Delete file from storage
        const { error: storageError } = await supabase.storage.from('documents').remove([material.file_path]);
        if(storageError) throw storageError;

        // 2. Delete from DB
        const { error: dbError } = await supabase.from('course_materials').delete().eq('id', material.id);
        if(dbError) throw dbError;

        setMaterials(prev => prev.filter(m => m.id !== material.id));
        toast({ title: "Material Deleted", description: "The material has been removed successfully." });

    } catch (error: any) {
        toast({ title: "Deletion Failed", description: error.message, variant: "destructive" });
    }
  }

  if (authLoading || loadingData || !profile || profile.role !== 'lecturer') {
     return (
       <div className="space-y-6">
         <Skeleton className="h-8 w-1/2" />
         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
           <Skeleton className="h-48 w-full" />
           <Skeleton className="h-48 w-full" />
         </div>
       </div>
     );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, {profile.fullName}!</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* My Courses and Uploads */}
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <BookOpen className="w-8 h-8 text-primary" />
                        <div>
                        <CardTitle>My Assigned Courses</CardTitle>
                        <CardDescription>Upload and manage materials for your courses.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {courses.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full">
                        {courses.map(course => (
                            <AccordionItem value={`course-${course.id}`} key={course.id}>
                                <AccordionTrigger className="font-headline text-lg">{course.code} - {course.title}</AccordionTrigger>
                                <AccordionContent>
                                    <form onSubmit={(e) => handleMaterialUpload(e, course.id!)} className="space-y-4 p-4 border rounded-lg bg-secondary/50">
                                        <h4 className="font-semibold">Upload New Material</h4>
                                        <div className="space-y-2">
                                            <label htmlFor="mat-title">Material Title</label>
                                            <Input id="mat-title" placeholder="e.g., Lecture 1 Slides" value={materialTitle} onChange={e => setMaterialTitle(e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <label htmlFor="mat-file">File</label>
                                            <Input id="mat-file" type="file" ref={fileInputRef} onChange={e => setMaterialFile(e.target.files ? e.target.files[0] : null)} />
                                        </div>
                                        <Button type="submit" size="sm"><PlusCircle className="mr-2 h-4 w-4"/>Add Material</Button>
                                    </form>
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

        {/* Manage Materials */}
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
                    {materials.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Course</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {materials.map(material => (
                                    <TableRow key={material.id}>
                                        <TableCell className="font-medium">{material.title}</TableCell>
                                        <TableCell className="text-muted-foreground">{(material as any).courses?.title || 'Unknown'}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button asChild variant="outline" size="icon"><Link href={material.file_url} target="_blank"><Download className="h-4 w-4" /></Link></Button>
                                             <AlertDialog>
                                                <AlertDialogTrigger asChild><Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Delete this material?</AlertDialogTitle>
                                                        <AlertDialogDescription>This will permanently remove the material. This action cannot be undone.</AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteMaterial(material)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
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

    