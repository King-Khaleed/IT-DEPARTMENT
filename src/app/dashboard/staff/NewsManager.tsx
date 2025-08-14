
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
import { PlusCircle, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { NewsItem } from "@/lib/data";

export function NewsManager() {
    const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedItem, setSelectedItem] = useState<NewsItem | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const { toast } = useToast();

    async function fetchNews() {
        setLoading(true);
        const { data, error } = await supabase.from('news_items').select('*').order('date', { ascending: false });
        if (error) {
            toast({ title: "Error fetching news", description: error.message, variant: "destructive" });
        } else {
            setNewsItems(data);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchNews();
    }, []);

    const handleEditClick = (item: NewsItem | null) => {
        setSelectedItem(item);
        setIsEditDialogOpen(true);
    };

    const handleDelete = async (item: NewsItem) => {
        const { error } = await supabase.from('news_items').delete().eq('id', item.id!);
        if (error) {
            toast({ title: "Error deleting news item", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: "News item deleted." });
            fetchNews();
        }
    };
    
    const slugify = (text: string) => text.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsSubmitting(true);
        const formData = new FormData(event.currentTarget);
        const values = Object.fromEntries(formData.entries());

        const newsData = {
            title: values.title as string,
            excerpt: values.excerpt as string,
            content: values.content as string,
            slug: slugify(values.title as string),
            date: new Date().toISOString()
        };
        
        const query = selectedItem?.id 
            ? supabase.from('news_items').update(newsData).eq('id', selectedItem.id)
            : supabase.from('news_items').insert(newsData);

        const { error } = await query;

        if (error) {
            toast({ title: `Error ${selectedItem?.id ? 'updating' : 'creating'} news`, description: error.message, variant: "destructive" });
        } else {
            toast({ title: "Success", description: `News item ${selectedItem?.id ? 'updated' : 'created'}.` });
            fetchNews();
            setIsEditDialogOpen(false);
            setSelectedItem(null);
        }
        setIsSubmitting(false);
    };
    
    if (loading) return <Skeleton className="h-64 w-full" />;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>News Management</CardTitle>
                <Button onClick={() => handleEditClick(null)}><PlusCircle className="mr-2"/>Add News Article</Button>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {newsItems.length > 0 ? newsItems.map(item => (
                            <TableRow key={item.id}>
                                <TableCell>{item.title}</TableCell>
                                <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">
                                    <AlertDialog>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem onClick={() => handleEditClick(item)}>Edit</DropdownMenuItem>
                                                <AlertDialogTrigger asChild><DropdownMenuItem className="text-red-500">Delete</DropdownMenuItem></AlertDialogTrigger>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <AlertDialogContent>
                                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete the news article.</AlertDialogDescription></AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(item)}>Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow><TableCell colSpan={3} className="text-center">No news items found.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>

             <Dialog open={isEditDialogOpen} onOpenChange={(isOpen) => { if (!isOpen) setSelectedItem(null); setIsEditDialogOpen(isOpen); }}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader><DialogTitle>{selectedItem?.id ? 'Edit' : 'Add'} News Article</DialogTitle></DialogHeader>
                    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                        <div>
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" name="title" defaultValue={selectedItem?.title} required />
                        </div>
                        <div>
                            <Label htmlFor="excerpt">Excerpt</Label>
                            <Textarea id="excerpt" name="excerpt" defaultValue={selectedItem?.excerpt} required />
                        </div>
                        <div>
                            <Label htmlFor="content">Content (HTML allowed)</Label>
                            <Textarea id="content" name="content" defaultValue={selectedItem?.content} rows={8} required />
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Article'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </Card>
    );
}

    