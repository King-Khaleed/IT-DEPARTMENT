
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { FileUp, Trash2, Edit, PlusCircle, Save } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { GalleryImage, NewsItem, StaffMember, Document, Course } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { documents as mockDocuments, newsItems as mockNews, galleryImages as mockGallery, staffMembers as mockStaff, courses as mockCourses } from "@/lib/data";


type SiteConfig = {
  [key: string]: string;
};

export default function OwnerDashboardPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const hodImageInputRef = useRef<HTMLInputElement>(null);
  const heroImageInputRef = useRef<HTMLInputElement>(null);

  const fetchAllData = async () => {
    setLoading(true);
    try {
        const [newsRes, galleryRes, staffRes, documentsRes, coursesRes, configRes] = await Promise.all([
            supabase.from('news_items').select('*').order('date', { ascending: false }),
            supabase.from('gallery_images').select('*').order('created_at', { ascending: false }),
            supabase.from('staff_members').select('*'),
            supabase.from('documents').select('*').order('date', { ascending: false }),
            supabase.from('courses').select('*'),
            supabase.from('site_config').select('*')
        ]);

        if (newsRes.error) { console.error('Error fetching news:', newsRes.error); setNews(mockNews); } 
        else { setNews(newsRes.data || []); }

        if (galleryRes.error) { console.error('Error fetching gallery:', galleryRes.error); setGallery(mockGallery); }
        else { setGallery(galleryRes.data || []); }
      
        if (staffRes.error) { console.error('Error fetching staff:', staffRes.error); setStaff(mockStaff); }
        else { setStaff(staffRes.data || []); }

        if (documentsRes.error) { console.error('Error fetching documents:', documentsRes.error); setDocuments(mockDocuments); }
        else { setDocuments(documentsRes.data || []); }

        if (coursesRes.error) { console.error('Error fetching courses:', coursesRes.error); setCourses(mockCourses); }
        else { setCourses(coursesRes.data || []); }
        
        if (configRes.error) { 
          console.error('Error fetching site config:', configRes.error); 
        } else {
            const configObject = (configRes.data || []).reduce((acc, item) => {
                acc[item.id] = item.value;
                return acc;
            }, {} as SiteConfig);
            setSiteConfig(configObject);
        }
    } catch (error: any) {
        console.error("Error fetching dashboard data:", error);
        toast({ title: "Error Fetching Data", description: "Could not load live data. Displaying cached version.", variant: "destructive" });
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
        if (profile?.role !== 'owner') {
            router.push('/dashboard');
        } else {
            fetchAllData();
        }
    }
  }, [profile, authLoading, router]);

  const handleConfigChange = (id: string, value: string) => {
    setSiteConfig(prev => ({ ...prev, [id]: value }));
  };
  
  const handleSaveConfig = async (ids: string[]) => {
      if (profile?.role !== 'owner') return;
      try {
          const updates = ids.map(id => ({
              id: id,
              value: siteConfig[id]
          }));

          const { error } = await supabase.from('site_config').upsert(updates);
          if (error) throw error;
          
          toast({ title: "Success!", description: "Homepage content has been updated." });
      } catch (error: any) {
          toast({ title: "Save Failed", description: error.message, variant: "destructive" });
      }
  };

  const handleImageUpload = async (file: File, bucket: string, path: string): Promise<string> => {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: '3600',
        upsert: true,
    });
    if (error) {
      if (error.message.includes("Bucket not found")) {
          throw new Error(`Storage bucket '${bucket}' not found. Please create it in your Supabase dashboard.`);
      }
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return publicUrl;
  };
  
  const handleSiteImageChange = async (event: React.ChangeEvent<HTMLInputElement>, configKey: string, bucket: string) => {
    if (profile?.role !== 'owner') return;
    const file = event.target.files?.[0];
    if (!file) return;

    try {
        const filePath = `public/${configKey}-${Date.now()}`;
        const publicUrl = await handleImageUpload(file, bucket, filePath);

        const { error } = await supabase.from('site_config').upsert({ id: configKey, value: publicUrl });
        if (error) throw error;
        
        setSiteConfig(prev => ({ ...prev, [configKey]: publicUrl }));
        toast({ title: "Image Updated!", description: "The image has been successfully changed." });
    } catch (error: any) {
        toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    }
  };

  const handleGalleryUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (profile?.role !== 'owner') return;
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const filePath = `public/gallery-${Date.now()}`;
      const publicUrl = await handleImageUpload(file, 'gallery', filePath);

      const { data, error } = await supabase.from('gallery_images').insert({ src: publicUrl, alt: 'Gallery Image' }).select().single();
      if (error) throw error;
      
      setGallery(prev => [data, ...prev]);
      toast({ title: "Image Uploaded", description: "New image added to the gallery." });

    } catch(error: any) {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    }
  };

  const handleDeleteGalleryImage = async (image: GalleryImage) => {
    if (profile?.role !== 'owner') return;
    try {
        const filePath = image.src.split('/gallery/')[1];
        if (!filePath) throw new Error("Invalid file path in URL");

        const { error: storageError } = await supabase.storage.from('gallery').remove([filePath]);
        if (storageError) throw storageError;

        const { error: dbError } = await supabase.from('gallery_images').delete().eq('id', image.id);
        if (dbError) throw dbError;

        setGallery(prev => prev.filter(img => img.id !== image.id));
        toast({ title: "Image Deleted", description: "The image was removed from the gallery." });
    } catch (error: any) {
        toast({ title: "Delete Failed", description: error.message, variant: "destructive" });
    }
  }


  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
        <Skeleton className="h-12 w-full" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={user?.user_metadata.avatar_url} />
          <AvatarFallback>{profile?.fullName?.charAt(0) ?? 'O'}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-2xl font-bold font-headline">Site Owner Dashboard</h2>
          <p className="text-muted-foreground">{user?.email}</p>
        </div>
      </div>
      
      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="news">News</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="contact">Contact Info</TabsTrigger>
        </TabsList>
        
        {/* Homepage Management */}
        <TabsContent value="homepage" className="mt-4 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Hero Section</CardTitle>
                    <CardDescription>Update the main banner on your homepage.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="hero-title">Hero Title</Label>
                        <Input id="hero-title" value={siteConfig.hero_title || ''} onChange={(e) => handleConfigChange('hero_title', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="hero-subtitle">Hero Subtitle</Label>
                        <Textarea id="hero-subtitle" value={siteConfig.hero_subtitle || ''} onChange={(e) => handleConfigChange('hero_subtitle', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Hero Image</Label>
                        <div className="flex items-center gap-4">
                            <Image src={siteConfig.hero_image_url || 'https://placehold.co/100x56.png'} alt="Hero preview" width={100} height={56} className="rounded-md object-cover border" />
                            <input type="file" ref={heroImageInputRef} className="hidden" accept="image/*" onChange={(e) => handleSiteImageChange(e, 'hero_image_url', 'site-images')} />
                            <Button variant="outline" onClick={() => heroImageInputRef.current?.click()}><FileUp className="mr-2 h-4 w-4" /> Change Image</Button>
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={() => handleSaveConfig(['hero_title', 'hero_subtitle'])}><Save className="mr-2"/>Save Changes</Button>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Meet the HOD Section</CardTitle>
                    <CardDescription>Manage the Head of Department's message.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="hod-name">HOD Name</Label>
                        <Input id="hod-name" value={siteConfig.hod_name || ''} onChange={(e) => handleConfigChange('hod_name', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="hod-bio">HOD Bio</Label>
                        <Textarea id="hod-bio" value={siteConfig.hod_bio || ''} onChange={(e) => handleConfigChange('hod_bio', e.target.value)} rows={5} />
                    </div>
                    <div className="space-y-2">
                        <Label>HOD Image</Label>
                        <div className="flex items-center gap-4">
                             <Image src={siteConfig.hod_image_url || 'https://placehold.co/80x80.png'} alt="HOD preview" width={80} height={80} className="rounded-full object-cover border" />
                             <input type="file" ref={hodImageInputRef} className="hidden" accept="image/*" onChange={(e) => handleSiteImageChange(e, 'hod_image_url', 'site-images')} />
                             <Button variant="outline" onClick={() => hodImageInputRef.current?.click()}><FileUp className="mr-2 h-4 w-4" /> Change Image</Button>
                        </div>
                    </div>
                </CardContent>
                 <CardFooter>
                    <Button onClick={() => handleSaveConfig(['hod_name', 'hod_bio'])}><Save className="mr-2"/>Save Changes</Button>
                </CardFooter>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Mission & Vision</CardTitle>
                    <CardDescription>Define the department's core values.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="mission-text">Mission Statement</Label>
                        <Textarea id="mission-text" value={siteConfig.mission_statement || ''} onChange={(e) => handleConfigChange('mission_statement', e.target.value)} rows={4} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="vision-text">Vision Statement</Label>
                        <Textarea id="vision-text" value={siteConfig.vision_statement || ''} onChange={(e) => handleConfigChange('vision_statement', e.target.value)} rows={4} />
                    </div>
                </CardContent>
                 <CardFooter>
                    <Button onClick={() => handleSaveConfig(['mission_statement', 'vision_statement'])}><Save className="mr-2"/>Save Changes</Button>
                </CardFooter>
            </Card>
        </TabsContent>

        <TabsContent value="staff" className="mt-4">
           <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Staff Management</CardTitle>
                    <CardDescription>Add, edit, or remove staff members from the "About Us" page.</CardDescription>
                  </div>
                  <Button disabled><PlusCircle className="mr-2"/>Add Staff Member</Button>
              </div>
            </CardHeader>
            <CardContent>
               <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Photo</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staff.map(member => (
                      <TableRow key={member.email}>
                        <TableCell><Avatar><AvatarImage src={member.imageUrl}/><AvatarFallback>{member.name.charAt(0)}</AvatarFallback></Avatar></TableCell>
                        <TableCell className="font-medium">{member.name}</TableCell>
                        <TableCell>{member.title}</TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button variant="outline" size="sm" disabled><Edit className="mr-2"/>Edit</Button>
                          <Button variant="destructive" size="sm" disabled><Trash2 className="mr-2"/>Delete</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
               </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="news" className="mt-4">
            <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                      <div>
                        <CardTitle>News Management</CardTitle>
                        <CardDescription>Create, edit, or delete news articles.</CardDescription>
                      </div>
                      <Button disabled><PlusCircle className="mr-2"/>Create Article</Button>
                  </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Excerpt</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {news.map(item => (
                                <TableRow key={item.slug}>
                                    <TableCell className="font-medium">{item.title}</TableCell>
                                    <TableCell>{item.excerpt}</TableCell>
                                    <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="outline" size="sm" disabled><Edit className="mr-2"/>Edit</Button>
                                        <Button variant="destructive" size="sm" disabled><Trash2 className="mr-2"/>Delete</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="courses" className="mt-4">
           <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                      <div>
                        <CardTitle>Course Management</CardTitle>
                        <CardDescription>Add, edit, or remove courses.</CardDescription>
                      </div>
                      <Button disabled><PlusCircle className="mr-2"/>Add Course</Button>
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
                                        <Button variant="outline" size="sm" disabled><Edit className="mr-2"/>Edit</Button>
                                        <Button variant="destructive" size="sm" disabled><Trash2 className="mr-2"/>Delete</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
        
        <TabsContent value="gallery" className="mt-4">
          <Card>
            <CardHeader>
               <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Gallery Management</CardTitle>
                    <CardDescription>Upload or delete images from your gallery.</CardDescription>
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleGalleryUpload} />
                  <Button onClick={() => fileInputRef.current?.click()}><FileUp className="mr-2"/>Upload Image</Button>
              </div>
            </CardHeader>
            <CardContent>
              {gallery.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {gallery.map(image => (
                    <Card key={image.id} className="relative group">
                      <Image src={image.src} alt={image.alt || 'Gallery image'} width={200} height={200} className="rounded-md object-cover aspect-square" />
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive" size="icon"><Trash2 /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Image?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will permanently remove the image from the gallery. This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteGalleryImage(image)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                         </AlertDialog>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No images in the gallery yet. Click "Upload Image" to add one.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="documents" className="mt-4">
            <Card>
                <CardHeader>
                     <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Documents Management</CardTitle>
                            <CardDescription>Upload and manage newsletters and timetables.</CardDescription>
                        </div>
                        <Button disabled><FileUp className="mr-2"/>Upload Document</Button>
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
                                      <Button variant="outline" size="sm" disabled><Edit className="mr-2"/>Edit</Button>
                                      <Button variant="destructive" size="sm" disabled><Trash2 className="mr-2"/>Delete</Button>
                                  </TableCell>
                              </TableRow>
                           ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="contact" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Contact Page Management</CardTitle>
              <CardDescription>Update contact details and location.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" value={siteConfig.contact_address || ''} onChange={e => handleConfigChange('contact_address', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" value={siteConfig.contact_phone || ''} onChange={e => handleConfigChange('contact_phone', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Support Email</Label>
                <Input id="email" value={siteConfig.contact_email || ''} onChange={e => handleConfigChange('contact_email', e.target.value)} />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={() => handleSaveConfig(['contact_address', 'contact_phone', 'contact_email'])}><Save className="mr-2"/>Save Contact Details</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
