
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
import { supabase } from "@/lib/supabaseClient";
import type { Course, CourseMaterial } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

type CourseWithMaterials = Course & {
    course_materials: CourseMaterial[];
}

export default function LecturerDashboardPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [courses, setCourses] = useState<CourseWithMaterials[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedCourseForUpload, setSelectedCourseForUpload] = useState<Course | null>(null);
  const [materialFile, setMaterialFile] = useState<File | null>(null);


  async function fetchLecturerData() {
    if (!user) return;
    setLoadingData(true);
    const { data, error } = await supabase
      .from('courses')
      .select('*, course_materials(*)')
      .eq('lecturer_id', user.id);

    if (error) {
      toast({ title: "Error fetching courses", description: error.message, variant: "destructive" });
    } else {
      setCourses(data as CourseWithMaterials[]);
    }
    setLoadingData(false);
  }

  useEffect(() => {
    if (!authLoading) {
      if (!user || profile?.role !== 'lecturer') {
        router.push('/dashboard');
      } else {
        fetchLecturerData();
      }
    }
  }, [profile, authLoading, user, router]);
  
  const handleOpenUploadDialog = (course: Course) => {
    setSelectedCourseForUpload(course);
    setIsUploadDialogOpen(true);
  }
  
  const handleUploadSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!materialFile || !selectedCourseForUpload || !user) {
        toast({ title: "Error", description: "File, course, or user not specified.", variant: "destructive" });
        return;
    }
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const title = formData.get("title") as string;

    const filePath = `course-materials/${selectedCourseForUpload.id}/${Date.now()}-${materialFile.name}`;
    const { error: uploadError } = await supabase.storage.from('course-materials').upload(filePath, materialFile);

    if (uploadError) {
        toast({ title: "Upload Error", description: uploadError.message, variant: "destructive" });
        setIsSubmitting(false);
        return;
    }

    const { data: { publicUrl } } = supabase.storage.from('course-materials').getPublicUrl(filePath);

    const { error: dbError } = await supabase.from('course_materials').insert({
        course_id: selectedCourseForUpload.id!,
        lecturer_id: user.id,
        title: title,
        file_url: publicUrl,
        file_path: filePath,
    });
    
    if (dbError) {
        toast({ title: "Database Error", description: dbError.message, variant: "destructive" });
    } else {
        toast({ title: "Success", description: "Material uploaded successfully." });
        fetchLecturerData(); // Refresh data
        setIsUploadDialogOpen(false);
        setMaterialFile(null);
    }
    setIsSubmitting(false);
  }
  
  const handleDeleteMaterial = async (material: CourseMaterial) => {
    const { error: storageError } = await supabase.storage.from('course-materials').remove([material.file_path]);
    if (storageError) {
      toast({ title: "Storage Error", description: storageError.message, variant: "destructive" });
      return;
    }
    
    const { error: dbError } = await supabase.from('course_materials').delete().eq('id', material.id);
     if (dbError) {
      toast({ title: "Database Error", description: dbError.message, variant: "destructive" });
    } else {
      toast({ title: "Success", description: "Material deleted." });
      fetchLecturerData(); // Refresh data
    }
  }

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

  const allMaterials = courses.flatMap(c => c.course_materials);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, {profile.full_name}!</h2>
      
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
                    {courses.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full">
                        {courses.map(course => (
                            <AccordionItem value={`course-${course.id}`} key={course.id}>
                                <AccordionTrigger className="font-headline text-lg">{course.code} - {course.title}</AccordionTrigger>
                                <AccordionContent>
                                    <p className="text-muted-foreground mb-4">Use the button below to upload new materials for this course.</p>
                                    <Button onClick={() => handleOpenUploadDialog(course)}><PlusCircle className="mr-2 h-4 w-4"/>Upload Material</Button>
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
                    {allMaterials.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {allMaterials.map(material => (
                                    <TableRow key={material.id}>
                                        <TableCell className="font-medium">{material.title}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button asChild variant="ghost" size="icon"><Link href={material.file_url} target="_blank"><Download className="h-4 w-4" /></Link></Button>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This action will permanently delete the material.</AlertDialogDescription></AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteMaterial(material)}>Delete</AlertDialogAction>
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
      
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Upload Material for {selectedCourseForUpload?.title}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUploadSubmit} className="grid gap-4 py-4">
                <div>
                    <Label htmlFor="title">Material Title</Label>
                    <Input id="title" name="title" required placeholder="e.g. Lecture 1 Slides"/>
                </div>
                <div>
                   <Label htmlFor="file">File</Label>
                   <Input id="file" name="file" type="file" onChange={(e) => e.target.files && setMaterialFile(e.target.files[0])} required />
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                    <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Uploading...' : 'Upload'}</Button>
                </DialogFooter>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
