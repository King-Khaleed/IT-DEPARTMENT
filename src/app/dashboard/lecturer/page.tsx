
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Upload, BookOpen, Trash2, Download, PlusCircle, Edit } from "lucide-react";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Course, CourseMaterial } from "@/lib/data";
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
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

// Define a more specific type for course materials with the course title
interface MaterialWithCourseTitle extends CourseMaterial {
  courses: { title: string } | null;
}

export default function LecturerDashboardPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [loadingData, setLoadingData] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [materials, setMaterials] = useState<MaterialWithCourseTitle[]>([]);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<CourseMaterial | null>(null);
  const [editedTitle, setEditedTitle] = useState("");

  // State for upload form
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!user || profile?.role !== 'lecturer') {
        router.push('/dashboard');
        return;
      }
      
      const fetchLecturerData = async () => {
        setLoadingData(true);
        try {
          // Fetch courses assigned to this lecturer
          const { data: coursesData, error: coursesError } = await supabase
            .from('courses')
            .select('*')
            .eq('lecturer_id', user.id);
          
          if (coursesError) throw coursesError;
          setCourses(coursesData || []);
    
          // Fetch all materials uploaded by this lecturer, and join the course title
          const { data: materialsData, error: materialsError } = await supabase
            .from('course_materials')
            .select('*, courses(title)')
            .eq('lecturer_id', user.id)
            .order('uploaded_at', { ascending: false });
          
          if (materialsError) throw materialsError;
          setMaterials(materialsData as MaterialWithCourseTitle[] || []);
    
        } catch (error: any) {
          console.error("Error fetching lecturer data:", error);
          toast({ title: "Error", description: "Could not fetch dashboard data.", variant: "destructive" });
        } finally {
          setLoadingData(false);
        }
      };

      fetchLecturerData();
    }
  }, [profile, authLoading, user, router, toast]);
  
  const handleOpenUploadDialog = (course: Course) => {
    setSelectedCourse(course);
    setIsUploadDialogOpen(true);
  };

  const handleMaterialUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialFile || !materialTitle || !user || !selectedCourse) {
        toast({ title: "Missing information", description: "Please provide a title and select a file.", variant: "destructive" });
        return;
    }

    try {
        const fileExt = materialFile.name.split('.').pop();
        const filePath = `materials/${selectedCourse.id}/${materialTitle.replace(/\s+/g, '-')}-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, materialFile);
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(filePath);

        const { data, error: insertError } = await supabase.from('course_materials').insert({
            course_id: selectedCourse.id,
            title: materialTitle,
            file_url: publicUrl,
            file_path: filePath,
            lecturer_id: user.id
        }).select('*, courses(title)').single();
        if (insertError) throw insertError;

        setMaterials(prev => [data as MaterialWithCourseTitle, ...prev]);
        toast({ title: "Upload Successful!", description: `${materialTitle} has been uploaded.` });
        
        setMaterialTitle('');
        setMaterialFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setIsUploadDialogOpen(false);

    } catch (error: any) {
        toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    }
  }

  const handleDeleteMaterial = async (material: CourseMaterial) => {
    try {
        const { error: storageError } = await supabase.storage.from('documents').remove([material.file_path]);
        if(storageError) throw storageError;

        const { error: dbError } = await supabase.from('course_materials').delete().eq('id', material.id);
        if(dbError) throw dbError;

        setMaterials(prev => prev.filter(m => m.id !== material.id));
        toast({ title: "Material Deleted", description: "The material has been removed successfully." });

    } catch (error: any) {
        toast({ title: "Deletion Failed", description: error.message, variant: "destructive" });
    }
  }

  const handleOpenEditDialog = (material: CourseMaterial) => {
    setEditingMaterial(material);
    setEditedTitle(material.title);
    setIsEditDialogOpen(true);
  };

  const handleUpdateMaterialTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editedTitle || !editingMaterial) return;

    try {
      const { data, error } = await supabase
        .from('course_materials')
        .update({ title: editedTitle })
        .eq('id', editingMaterial.id)
        .select('*, courses(title)')
        .single();
      
      if (error) throw error;

      setMaterials(prev => prev.map(m => m.id === editingMaterial.id ? (data as MaterialWithCourseTitle) : m));
      toast({ title: "Success", description: "Material title updated." });
      setIsEditDialogOpen(false);
      setEditingMaterial(null);

    } catch (error: any) {
       toast({ title: "Update Failed", description: error.message, variant: "destructive" });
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
                                    <p className="text-muted-foreground mb-4">Use the button below to upload new materials like lecture slides, syllabi, or assignments for this course.</p>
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
                                        <TableCell className="text-muted-foreground">{material.courses?.title || 'Unknown'}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button asChild variant="ghost" size="icon"><Link href={material.file_url} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4" /></Link></Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleOpenEditDialog(material)}><Edit className="h-4 w-4" /></Button>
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
      
      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Material for {selectedCourse?.title}</DialogTitle>
            <DialogDescription>
              Select a file and provide a title for your new course material.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleMaterialUpload} className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="mat-title">Material Title</label>
              <Input id="mat-title" placeholder="e.g., Lecture 1 Slides" value={materialTitle} onChange={e => setMaterialTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label htmlFor="mat-file">File</label>
              <Input id="mat-file" type="file" ref={fileInputRef} onChange={e => setMaterialFile(e.target.files ? e.target.files[0] : null)} />
            </div>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
              <Button type="submit"><Upload className="mr-2 h-4 w-4"/>Upload</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Material Title</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateMaterialTitle} className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="edit-mat-title">Material Title</label>
              <Input id="edit-mat-title" value={editedTitle} onChange={e => setEditedTitle(e.target.value)} />
            </div>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
              <Button type="submit"><Edit className="mr-2 h-4 w-4"/>Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
