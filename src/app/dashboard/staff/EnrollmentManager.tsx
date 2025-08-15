
"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

type Enrollment = {
    id: number;
    student_id: string;
    course_id: number;
    profiles: { full_name: string } | null;
    courses: { title: string } | null;
};

type Student = { id: string; full_name: string; };
type Course = { id: number; title: string; };

export function EnrollmentManager() {
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { toast } = useToast();

    async function fetchData() {
        setLoading(true);
        const { data: enrollmentData, error: enrollmentError } = await supabase.from('student_enrollments').select('*, profiles(full_name), courses(title)');
        const { data: studentData, error: studentError } = await supabase.from('profiles').select('id, full_name').eq('role', 'student');
        const { data: courseData, error: courseError } = await supabase.from('courses').select('id, title');
        
        if (enrollmentError || studentError || courseError) {
            toast({ title: "Error fetching data", description: enrollmentError?.message || studentError?.message || courseError?.message, variant: "destructive" });
        } else {
            setEnrollments(enrollmentData as Enrollment[]);
            setStudents(studentData);
            setCourses(courseData);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (enrollmentId: number) => {
        const { error } = await supabase.from('student_enrollments').delete().eq('id', enrollmentId);
        if (error) {
            toast({ title: "Error deleting enrollment", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: "Enrollment deleted successfully." });
            fetchData(); // Refresh list
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsSubmitting(true);
        const formData = new FormData(event.currentTarget);
        const studentId = formData.get("student_id") as string;
        const courseId = formData.get("course_id") as string;

        if (!studentId || !courseId) {
             toast({ title: "Error", description: "Please select both a student and a course.", variant: "destructive" });
             setIsSubmitting(false);
             return;
        }

        const { error } = await supabase.from('student_enrollments').insert({
            student_id: studentId,
            course_id: Number(courseId)
        });

        if (error) {
            toast({ title: "Error creating enrollment", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: "Enrollment created successfully." });
            fetchData();
            setIsDialogOpen(false);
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
                    <CardTitle>Enrollment Management</CardTitle>
                </div>
                <Button onClick={() => setIsDialogOpen(true)}><PlusCircle className="mr-2"/>Enroll Student</Button>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Student</TableHead>
                            <TableHead>Course</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {enrollments.length > 0 ? enrollments.map(enrollment => (
                            <TableRow key={enrollment.id}>
                                <TableCell>{enrollment.profiles?.full_name || 'N/A'}</TableCell>
                                <TableCell>{enrollment.courses?.title || 'N/A'}</TableCell>
                                <TableCell className="text-right">
                                     <AlertDialog>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <AlertDialogTrigger asChild><DropdownMenuItem className="text-red-500">Remove Enrollment</DropdownMenuItem></AlertDialogTrigger>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <AlertDialogContent>
                                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will un-enroll the student from the course.</AlertDialogDescription></AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(enrollment.id)}>Remove</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow><TableCell colSpan={3} className="text-center">No enrollments found.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Enroll Student in Course</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                       <div>
                            <Label htmlFor="student_id">Student</Label>
                            <Select name="student_id" required>
                                <SelectTrigger><SelectValue placeholder="Select a student" /></SelectTrigger>
                                <SelectContent>
                                    {students.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="course_id">Course</Label>
                             <Select name="course_id" required>
                                <SelectTrigger><SelectValue placeholder="Select a course" /></SelectTrigger>
                                <SelectContent>
                                    {courses.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.title}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Enrolling...' : 'Enroll Student'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </Card>
    );
}
