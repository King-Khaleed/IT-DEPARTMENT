
"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { PlusCircle, Edit, Trash2, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { Course } from "@/lib/data";

type Lecturer = {
    id: string;
    full_name: string;
}

export function CourseManager() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [lecturers, setLecturers] = useState<Lecturer[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [courseDocument, setCourseDocument] = useState<File | null>(null);
    const { toast } = useToast();

    async function fetchCoursesAndLecturers() {
        setLoading(true);
        const { data: courseData, error: courseError } = await supabase.from('courses').select('*, profiles(full_name)').order('created_at', { ascending: false });
        const { data: lecturerData, error: lecturerError } = await supabase.from('profiles').select('id, full_name').eq('role', 'lecturer');

        if (courseError || lecturerError) {
            toast({ title: "Error", description: courseError?.message || lecturerError?.message, variant: "destructive" });
        } else {
            const formattedCourses = courseData.map(c => ({...c, lecturerName: (c.profiles as any)?.full_name || 'Unassigned'}));
            setCourses(formattedCourses);
            setLecturers(lecturerData);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchCoursesAndLecturers();
    }, []);

    const handleEditClick = (course: Course | null) => {
        setSelectedCourse(course);
        setCourseDocument(null);
        setIsEditDialogOpen(true);
    };

    const handleDelete = async (courseId: number) => {
        const { error } = await supabase.from('courses').delete().eq('id', courseId);
        if (error) {
            toast({ title: "Error deleting course", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: "Course deleted successfully." });
            fetchCoursesAndLecturers(); // Refresh list
        }
    };
    
    const slugify = (text: string) => text.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsSubmitting(true);
        const formData = new FormData(event.currentTarget);
        const values = Object.fromEntries(formData.entries());

        let documentUrl = selectedCourse?.document_url || '';
        let documentFilePath = selectedCourse?.document_file_path || '';

        if (courseDocument) {
            const filePath = `course-documents/${Date.now()}-${courseDocument.name}`;
            const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, courseDocument);
            if (uploadError) {
                toast({ title: "Document upload error", description: uploadError.message, variant: "destructive" });
                setIsSubmitting(false);
                return;
            }
            const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(filePath);
            documentUrl = publicUrl;
            documentFilePath = filePath;
        }

        const courseData = {
            title: values.title as string,
            code: values.code as string,
            credits: Number(values.credits),
            description: values.description as string,
            fullDescription: values.fullDescription as string,
            lecturer_id: values.lecturer_id === 'unassigned' ? null : values.lecturer_id as string,
            slug: slugify(values.title as string),
            document_url: documentUrl,
            document_file_path: documentFilePath
        };
        
        const query = selectedCourse?.id
            ? supabase.from('courses').update(courseData).eq('id', selectedCourse.id)
            : supabase.from('courses').insert(courseData);

        const { error } = await query;

        if (error) {
            toast({ title: `Error ${selectedCourse?.id ? 'updating' : 'creating'} course`, description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: `Course ${selectedCourse?.id ? 'updated' : 'created'} successfully.` });
            fetchCoursesAndLecturers();
            setIsEditDialogOpen(false);
            setSelectedCourse(null);
        }
        setIsSubmitting(false);
    };

    if (loading) {
        return <Skeleton className="h-64 w-full" />
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Course Management</CardTitle>
                </div>
                <Button onClick={() => handleEditClick(null)}><PlusCircle className="mr-2"/>Add New Course</Button>
            </CardHeader>
            <CardContent>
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
                        {courses.length > 0 ? courses.map(course => (
                            <TableRow key={course.id}>
                                <TableCell>{course.code}</TableCell>
                                <TableCell>{course.title}</TableCell>
                                <TableCell>{course.lecturerName || 'Unassigned'}</TableCell>
                                <TableCell className="text-right">
                                     <AlertDialog>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem onClick={() => handleEditClick(course)}>Edit</DropdownMenuItem>
                                                <AlertDialogTrigger asChild><DropdownMenuItem className="text-red-500">Delete</DropdownMenuItem></AlertDialogTrigger>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <AlertDialogContent>
                                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. This will permanently delete the course.</AlertDialogDescription></AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(course.id!)}>Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow><TableCell colSpan={4} className="text-center">No courses found.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>

            <Dialog open={isEditDialogOpen} onOpenChange={(isOpen) => { if (!isOpen) setSelectedCourse(null); setIsEditDialogOpen(isOpen); }}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{selectedCourse?.id ? 'Edit Course' : 'Add New Course'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="title">Title</Label>
                                <Input id="title" name="title" defaultValue={selectedCourse?.title} required />
                            </div>
                             <div>
                                <Label htmlFor="code">Code</Label>
                                <Input id="code" name="code" defaultValue={selectedCourse?.code} required />
                            </div>
                       </div>
                        <div>
                            <Label htmlFor="lecturer_id">Lecturer</Label>
                            <Select name="lecturer_id" defaultValue={selectedCourse?.lecturer_id || 'unassigned'}>
                                <SelectTrigger><SelectValue placeholder="Assign a lecturer" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unassigned">Unassigned</SelectItem>
                                    {lecturers.map(l => <SelectItem key={l.id} value={l.id}>{l.full_name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="credits">Credits</Label>
                            <Input id="credits" name="credits" type="number" defaultValue={selectedCourse?.credits} required />
                        </div>
                        <div>
                            <Label htmlFor="description">Short Description</Label>
                            <Textarea id="description" name="description" defaultValue={selectedCourse?.description} required />
                        </div>
                         <div>
                            <Label htmlFor="fullDescription">Full Description (HTML allowed)</Label>
                            <Textarea id="fullDescription" name="fullDescription" defaultValue={selectedCourse?.fullDescription} rows={6} required />
                        </div>
                        <div>
                           <Label htmlFor="document">Associated Document (e.g. Syllabus)</Label>
                           <Input id="document" name="document" type="file" onChange={(e) => e.target.files && setCourseDocument(e.target.files[0])} accept=".pdf,.doc,.docx" />
                           {courseDocument && <p className="text-sm mt-2 text-muted-foreground">New: {courseDocument.name}</p>}
                           {!courseDocument && selectedCourse?.document_url && <p className="text-sm mt-2 text-muted-foreground">Current: <a href={selectedCourse.document_url} target="_blank" rel="noopener noreferrer" className="underline">View Document</a></p>}
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Course'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </Card>
    );
}

    