
"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { GalleryImage } from "@/lib/data";
import Image from "next/image";

export function GalleryManager() {
    const [images, setImages] = useState<GalleryImage[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const { toast } = useToast();

    async function fetchImages() {
        setLoading(true);
        const { data, error } = await supabase.from('gallery_images').select('*').order('created_at', { ascending: false });
        if (error) {
            toast({ title: "Error fetching gallery images", description: error.message, variant: "destructive" });
        } else {
            setImages(data);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchImages();
    }, []);

    const handleDelete = async (image: GalleryImage) => {
        const { error: storageError } = await supabase.storage.from('gallery').remove([image.file_path]);
         if (storageError) {
             toast({ title: "Storage Error", description: storageError.message, variant: "destructive" });
             // proceed to delete DB record anyway
         }

        const { error } = await supabase.from('gallery_images').delete().eq('id', image.id);
        if (error) {
            toast({ title: "Error deleting image record", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: "Image deleted from gallery." });
            fetchImages();
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!imageFile) {
            toast({ title: "No image selected", description: "Please select an image to upload.", variant: "destructive" });
            return;
        }
        setIsSubmitting(true);
        const formData = new FormData(event.currentTarget);
        const values = Object.fromEntries(formData.entries());

        const filePath = `public/${Date.now()}-${imageFile.name}`;
        const { error: uploadError } = await supabase.storage.from('gallery').upload(filePath, imageFile);

        if (uploadError) {
            toast({ title: "Upload Error", description: uploadError.message, variant: "destructive" });
            setIsSubmitting(false);
            return;
        }

        const { data: { publicUrl } } = supabase.storage.from('gallery').getPublicUrl(filePath);

        const imageData = {
            alt: values.alt as string,
            hint: values.hint as string,
            src: publicUrl,
            file_path: filePath,
        };
        
        const { error } = await supabase.from('gallery_images').insert(imageData);

        if (error) {
            toast({ title: "Error saving image data", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: "Image added to gallery." });
            fetchImages();
            setIsDialogOpen(false);
        }
        setIsSubmitting(false);
    };

    if (loading) return <Skeleton className="h-64 w-full" />;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Gallery Management</CardTitle>
                <Button onClick={() => setIsDialogOpen(true)}><PlusCircle className="mr-2"/>Upload Image</Button>
            </CardHeader>
            <CardContent>
                {images.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {images.map(img => (
                            <div key={img.id} className="relative group">
                                <Image src={img.src} alt={img.alt || 'Gallery image'} width={200} height={200} className="rounded-md object-cover aspect-square" />
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="destructive" size="icon"><Trash2 /></Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete this image from the gallery.</AlertDialogDescription></AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(img)}>Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground p-8">No images in the gallery yet.</p>
                )}
            </CardContent>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Upload New Image</DialogTitle></DialogHeader>
                    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                        <div>
                            <Label htmlFor="alt">Alternative Text (for accessibility)</Label>
                            <Input id="alt" name="alt" required />
                        </div>
                         <div>
                            <Label htmlFor="hint">AI Hint (one or two keywords)</Label>
                            <Input id="hint" name="hint" />
                        </div>
                        <div>
                           <Label htmlFor="image">Image File</Label>
                           <Input id="image" name="image" type="file" onChange={(e) => e.target.files && setImageFile(e.target.files[0])} required accept="image/*" />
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

