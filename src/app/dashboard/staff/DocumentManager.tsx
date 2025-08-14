
"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Trash2, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { Document } from "@/lib/data";

export function DocumentManager() {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const { toast } = useToast();

    async function fetchDocuments() {
        setLoading(true);
        const { data, error } = await supabase.from('documents').select('*').order('created_at', { ascending: false });
        if (error) {
            toast({ title: "Error fetching documents", description: error.message, variant: "destructive" });
        } else {
            setDocuments(data);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchDocuments();
    }, []);
    
    const handleDelete = async (doc: Document) => {
        // Delete file from storage
        const { error: storageError } = await supabase.storage.from('documents').remove([doc.file_path]);
        if (storageError) {
             toast({ title: "Storage Error", description: storageError.message, variant: "destructive" });
             return;
        }

        // Delete record from table
        const { error } = await supabase.from('documents').delete().eq('id', doc.id);
        if (error) {
            toast({ title: "Error deleting document", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: "Document deleted." });
            fetchDocuments();
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!documentFile) {
            toast({ title: "No file selected", description: "Please select a file to upload.", variant: "destructive" });
            return;
        }
        setIsSubmitting(true);
        const formData = new FormData(event.currentTarget);
        const values = Object.fromEntries(formData.entries());

        const filePath = `public/${Date.now()}-${documentFile.name}`;
        const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, documentFile);

        if (uploadError) {
            toast({ title: "Upload Error", description: uploadError.message, variant: "destructive" });
            setIsSubmitting(false);
            return;
        }

        const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(filePath);

        const docData = {
            title: values.title as string,
            type: values.type as string,
            version: values.version as string,
            url: publicUrl,
            file_path: filePath,
        };
        
        const { error } = await supabase.from('documents').insert(docData);

        if (error) {
            toast({ title: "Error creating document", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: "Document created successfully." });
            fetchDocuments();
            setIsDialogOpen(false);
        }
        setIsSubmitting(false);
    };

    if (loading) return <Skeleton className="h-64 w-full" />;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Document Management</CardTitle>
                <Button onClick={() => setIsDialogOpen(true)}><PlusCircle className="mr-2"/>Upload Document</Button>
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
                        {documents.length > 0 ? documents.map(doc => (
                            <TableRow key={doc.id}>
                                <TableCell>{doc.title}</TableCell>
                                <TableCell className="capitalize">{doc.type}</TableCell>
                                <TableCell>{new Date(doc.date).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">
                                    <AlertDialog>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <AlertDialogTrigger asChild><DropdownMenuItem className="text-red-500">Delete</DropdownMenuItem></AlertDialogTrigger>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <AlertDialogContent>
                                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This action will permanently delete the document.</AlertDialogDescription></AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(doc)}>Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow><TableCell colSpan={4} className="text-center">No documents found.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Upload New Document</DialogTitle></DialogHeader>
                    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                        <div>
                            <Label htmlFor="title">Document Title</Label>
                            <Input id="title" name="title" required />
                        </div>
                         <div>
                            <Label htmlFor="type">Document Type</Label>
                            <Select name="type" required>
                                <SelectTrigger><SelectValue placeholder="Select type..." /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newsletter">Newsletter</SelectItem>
                                    <SelectItem value="timetable">Timetable</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="version">Version (Optional)</Label>
                            <Input id="version" name="version" />
                        </div>
                        <div>
                           <Label htmlFor="file">File</Label>
                           <Input id="file" name="file" type="file" onChange={(e) => e.target.files && setDocumentFile(e.target.files[0])} required />
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Uploading...' : 'Upload'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </Card>
    );
}
