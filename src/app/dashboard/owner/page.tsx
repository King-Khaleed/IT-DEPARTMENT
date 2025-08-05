
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState, useReducer, useRef } from "react";
import Image from "next/image";
import { FileUp, Trash2, Edit, PlusCircle, Save, Upload } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { GalleryImage, NewsItem, StaffMember, Course } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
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

type SiteConfig = {
  [key: string]: string;
};

type Lecturer = {
    id: string;
    full_name: string;
}

// Reducer for managing complex form state
const formReducer = (state: any, action: any) => {
    switch(action.type) {
        case 'UPDATE_FIELD':
            return { ...state, [action.field]: action.value };
        case 'RESET_FORM':
            return action.initialState;
        case 'SET_EDITING':
            return { ...action.payload, isEditing: true, id: action.id };
        default:
            return state;
    }
}

const initialStaffState = { name: '', title: '', email: '', file: null, imageUrl: '', isEditing: false, id: null };
const initialNewsState = { title: '', excerpt: '', content: '', file: null, image_url: '', isEditing: false, id: null };
const initialCourseState = { id: null, title: '', code: '', credits: 3, description: '', fullDescription: '', lecturer_id: '', isEditing: false };
const initialGalleryState = { file: null, alt: '', hint: '' };
const initialContactState = { contact_address: '', contact_phone: '', contact_email: '' };

export default function OwnerDashboardPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [loadingData, setLoadingData] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({});
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  
  // Form states managed by reducer
  const [staffForm, dispatchStaffForm] = useReducer(formReducer, initialStaffState);
  const [newsForm, dispatchNewsForm] = useReducer(formReducer, initialNewsState);
  const [courseForm, dispatchCourseForm] = useReducer(formReducer, initialCourseState);
  const [galleryForm, dispatchGalleryForm] = useReducer(formReducer, initialGalleryState);
  const [contactForm, dispatchContactForm] = useReducer(formReducer, initialContactState);
  
  const heroImageInputRef = useRef<HTMLInputElement>(null);
  const hodImageInputRef = useRef<HTMLInputElement>(null);
  const galleryImageInputRef = useRef<HTMLInputElement>(null);

  const fetchAllData = async () => {
    setLoadingData(true);
    try {
        const [newsRes, galleryRes, staffRes, coursesRes, configRes, lecturersRes, contactRes] = await Promise.all([
            supabase.from('news_items').select('*').order('date', { ascending: false }),
            supabase.from('gallery_images').select('*').order('created_at', { ascending: false }),
            supabase.from('staff_members').select('*'),
            supabase.from('courses').select('*'),
            supabase.from('site_config').select('*'),
            supabase.from('profiles').select('id, full_name').eq('role', 'lecturer'),
            supabase.from('contact_info').select('*')
        ]);

        if (newsRes.error) { console.error('Error fetching news:', newsRes.error); setNews(mockNews); } 
        else { setNews(newsRes.data || []); }

        if (galleryRes.error) { console.error('Error fetching gallery:', galleryRes.error); setGallery(mockGallery); }
        else { setGallery(galleryRes.data || []); }
      
        if (staffRes.error) { console.error('Error fetching staff:', staffRes.error); setStaff(mockStaff); }
        else { setStaff(staffRes.data || []); }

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

        if(lecturersRes.error) { console.error("Error fetching lecturers", lecturersRes.error); } 
        else { setLecturers(lecturersRes.data || []); }
        
        if (contactRes.error) {
            console.error('Error fetching contact info:', contactRes.error);
        } else {
            const contactObject = (contactRes.data || []).reduce((acc, item) => {
                acc[item.id as keyof typeof initialContactState] = item.value;
                return acc;
            }, {} as typeof initialContactState);
             if (Object.keys(contactObject).length > 0) {
                dispatchContactForm({type: 'RESET_FORM', initialState: contactObject });
            }
        }


    } catch (error: any) {
        console.error("Error fetching dashboard data:", error);
        toast({ title: "Error Fetching Data", description: "Could not load live data. Displaying cached version.", variant: "destructive" });
    } finally {
        setLoadingData(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
        if (!user || profile?.role !== 'owner') {
            router.push('/login');
        } else {
            fetchAllData();
        }
    }
  }, [profile, user, authLoading, router]);

  const handleConfigChange = (id: string, value: string) => {
    setSiteConfig(prev => ({ ...prev, [id]: value }));
  };
  
  const handleSaveConfig = async (ids: string[]) => {
      if (profile?.role !== 'owner') return;
      try {
          const updates = ids.map(id => ({ id, value: siteConfig[id] || '' }));
          const { error } = await supabase.from('site_config').upsert(updates);
          if (error) throw error;
          toast({ title: "Success!", description: "Content has been updated." });
      } catch (error: any) {
          toast({ title: "Save Failed", description: error.message, variant: "destructive" });
      }
  };
  
  const handleSaveContactInfo = async (e: React.FormEvent) => {
      e.preventDefault();
      if (profile?.role !== 'owner') return;
      try {
          const updates = Object.entries(contactForm).map(([id, value]) => ({ id, value }));
          const { error } = await supabase.from('contact_info').upsert(updates);
          if (error) throw error;
          toast({ title: "Success!", description: "Contact information has been updated." });
      } catch (error: any) {
          toast({ title: "Save Failed", description: error.message, variant: "destructive" });
      }
  };

  const handleImageUpload = async (file: File, bucket: string, path: string): Promise<string> => {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, { cacheControl: '3600', upsert: true });
    if (error) {
      if (error.message.includes("Bucket not found")) throw new Error(`Storage bucket '${bucket}' not found. Please create it in your Supabase dashboard.`);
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
  
  const handleFormSubmit = async ({ event, formState, tableName, initialFormState, dispatch, storage, successMessage, idField = 'id' }: any) => {
    event.preventDefault();
    if (!user) return;
    
    // Use `imageUrl` for staff, and `image_url` for news
    const imageUrlField = tableName === 'staff_members' ? 'imageUrl' : 'image_url';
    let finalImageUrl = formState[imageUrlField];
    
    if (formState.file && storage) {
        try {
            const fileName = formState.title || formState.name || 'file';
            const filePath = `${storage.folder}/${fileName.replace(/\s+/g, '-')}-${Date.now()}`;
            finalImageUrl = await handleImageUpload(formState.file, storage.bucket, filePath);
        } catch(error: any) {
            toast({ title: "Image Upload Failed", description: error.message, variant: 'destructive' });
            return;
        }
    }
    
    const { file, isEditing, id, ...dbData } = formState;
    if (finalImageUrl) {
        dbData[imageUrlField] = finalImageUrl;
    }
    
    // Add date for new news articles
    if (tableName === 'news_items' && !isEditing) {
        dbData.date = new Date().toISOString();
    }

    const titleOrName = dbData.title || dbData.name;
    if (titleOrName) {
      dbData.slug = titleOrName.toLowerCase().replace(/\s+/g, '-').slice(0, 50);
    } else if (dbData.code) {
      dbData.slug = dbData.code.toLowerCase().replace(/\s+/g, '-').slice(0, 50);
    }
    
    try {
        let error;
        if(isEditing) {
            const { error: updateError } = await supabase.from(tableName).update(dbData).eq(idField, id);
            error = updateError;
        } else {
            const { error: insertError } = await supabase.from(tableName).insert(dbData).select();
            error = insertError;
        }
        if (error) throw error;
        
        toast({ title: "Success!", description: successMessage });
        if (dispatch && initialFormState) {
          dispatch({ type: 'RESET_FORM', initialState: initialFormState });
        }
        fetchAllData(); // Refresh data
    } catch (error: any) {
        toast({ title: "Operation Failed", description: error.message, variant: 'destructive' });
    }
  }

  const handleGalleryUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!galleryForm.file) {
      toast({ title: "No file selected", variant: "destructive" });
      return;
    }

    try {
      const filePath = `gallery/${galleryForm.file.name.replace(/\s+/g, '-')}-${Date.now()}`;
      const src = await handleImageUpload(galleryForm.file, 'site-images', filePath);

      const { error } = await supabase.from('gallery_images').insert({
        src,
        alt: galleryForm.alt,
        hint: galleryForm.hint,
      });

      if (error) throw error;

      toast({ title: "Image uploaded to gallery!" });
      dispatchGalleryForm({ type: 'RESET_FORM', initialState: initialGalleryState });
      if (galleryImageInputRef.current) galleryImageInputRef.current.value = "";
      fetchAllData();

    } catch (error: any) {
      toast({ title: "Gallery Upload Failed", description: error.message, variant: 'destructive' });
    }
  }

  const handleDelete = async (id: number | string, tableName: string, idField: string = 'id', imageUrl?: string | null) => {
    try {
        if (imageUrl) {
            const bucket = 'site-images';
            // Extract path from the full URL.
            const path = new URL(imageUrl).pathname.split(`/${bucket}/`)[1];
            if (path) {
                const { error: storageError } = await supabase.storage.from(bucket).remove([path]);
                if (storageError) {
                    console.error("Could not delete file from storage, but proceeding with DB deletion:", storageError.message);
                }
            }
        }
        const { error } = await supabase.from(tableName).delete().eq(idField, id);
        if (error) throw error;
        toast({ title: "Success", description: "Entry has been deleted." });
        fetchAllData();
    } catch(error: any) {
        toast({ title: "Deletion Failed", description: error.message, variant: "destructive" });
    }
  }

  const getLecturerName = (lecturerId: string | null | undefined) => {
    if (!lecturerId) return 'N/A';
    return lecturers.find(l => l.id === lecturerId)?.full_name || 'N/A';
  }

  if (authLoading || loadingData) {
    return (
        <div className="container mx-auto px-4 py-12 space-y-6">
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
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 space-y-6">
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
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="about">About Page</TabsTrigger>
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="news">News</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
        </TabsList>
        
        <TabsContent value="homepage" className="mt-4 space-y-6">
            <Card>
                <CardHeader><CardTitle>Hero Section</CardTitle></CardHeader>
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
                            <Button variant="outline" onClick={() => heroImageInputRef.current?.click()}><FileUp className="mr-2 h-4 w-4" /> Change</Button>
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={() => handleSaveConfig(['hero_title', 'hero_subtitle'])}><Save className="mr-2"/>Save Hero</Button>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader><CardTitle>Meet the HOD Section</CardTitle></CardHeader>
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
                             <Button variant="outline" onClick={() => hodImageInputRef.current?.click()}><FileUp className="mr-2 h-4 w-4" /> Change</Button>
                        </div>
                    </div>
                </CardContent>
                 <CardFooter>
                    <Button onClick={() => handleSaveConfig(['hod_name', 'hod_bio'])}><Save className="mr-2"/>Save HOD Info</Button>
                </CardFooter>
            </Card>
        </TabsContent>
        
        <TabsContent value="about" className="mt-4 space-y-6">
          <Card>
            <CardHeader><CardTitle>Mission &amp; Vision Statements</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="mission_statement">Mission Statement</Label>
                <Textarea id="mission_statement" value={siteConfig.mission_statement || ''} onChange={(e) => handleConfigChange('mission_statement', e.target.value)} rows={4} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vision_statement">Vision Statement</Label>
                <Textarea id="vision_statement" value={siteConfig.vision_statement || ''} onChange={(e) => handleConfigChange('vision_statement', e.target.value)} rows={4} />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={() => handleSaveConfig(['mission_statement', 'vision_statement'])}><Save className="mr-2" />Save Statements</Button>
            </CardFooter>
          </Card>
           <Card>
            <CardHeader><CardTitle>Department History</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="about_history">History Content</Label>
                <Textarea id="about_history" value={siteConfig.about_history || ''} onChange={(e) => handleConfigChange('about_history', e.target.value)} rows={8} />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={() => handleSaveConfig(['about_history'])}><Save className="mr-2" />Save History</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="staff" className="mt-4">
           <Card>
            <CardHeader>
                <CardTitle>{staffForm.isEditing ? "Edit Staff Member" : "Add New Staff Member"}</CardTitle>
            </CardHeader>
            <CardContent>
                <form className="grid sm:grid-cols-2 gap-4" onSubmit={(e) => handleFormSubmit({ event: e, formState: staffForm, tableName: 'staff_members', initialFormState: initialStaffState, dispatch: dispatchStaffForm, storage: { bucket: 'site-images', folder: 'staff-photos' }, successMessage: `Staff member ${staffForm.isEditing ? 'updated' : 'added'}.` })}>
                    <Input placeholder="Full Name" value={staffForm.name} onChange={(e) => dispatchStaffForm({type: 'UPDATE_FIELD', field: 'name', value: e.target.value})} required/>
                    <Input placeholder="Title / Role" value={staffForm.title} onChange={(e) => dispatchStaffForm({type: 'UPDATE_FIELD', field: 'title', value: e.target.value})} required/>
                    <Input type="email" placeholder="Email" value={staffForm.email} onChange={(e) => dispatchStaffForm({type: 'UPDATE_FIELD', field: 'email', value: e.target.value})} required/>
                    <Input type="file" accept="image/*" onChange={(e) => dispatchStaffForm({type: 'UPDATE_FIELD', field: 'file', value: e.target.files?.[0]})} />
                    <div className="sm:col-span-2 flex justify-end gap-2">
                        {staffForm.isEditing && <Button type="button" variant="ghost" onClick={() => dispatchStaffForm({type: 'RESET_FORM', initialState: initialStaffState})}>Cancel Edit</Button>}
                        <Button type="submit">{staffForm.isEditing ? <Save className="mr-2"/> : <PlusCircle className="mr-2"/>}{staffForm.isEditing ? "Save Changes" : "Add Staff"}</Button>
                    </div>
                </form>
            </CardContent>
            <CardContent>
               <Table>
                  <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Title</TableHead><TableHead>Email</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {staff.map(member => (
                      <TableRow key={member.id}>
                        <TableCell className="flex items-center gap-2"><Avatar><AvatarImage src={member.imageUrl}/><AvatarFallback>{member.name.charAt(0)}</AvatarFallback></Avatar>{member.name}</TableCell>
                        <TableCell>{member.title}</TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell className="text-right space-x-2">
                           <Button variant="ghost" size="icon" onClick={() => dispatchStaffForm({type: 'SET_EDITING', payload: member, id: member.id})}><Edit className="h-4 w-4"/></Button>
                           <Button variant="destructive" size="icon" onClick={() => handleDelete(member.id!, 'staff_members', 'id', member.imageUrl)}><Trash2 className="h-4 w-4"/></Button>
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
                <CardHeader><CardTitle>{newsForm.isEditing ? 'Edit Article' : 'Create New Article'}</CardTitle></CardHeader>
                <CardContent>
                    <form className="space-y-4" onSubmit={(e) => handleFormSubmit({ event: e, formState: newsForm, tableName: 'news_items', initialFormState: initialNewsState, dispatch: dispatchNewsForm, storage: { bucket: 'site-images', folder: 'news-images' }, successMessage: `Article ${newsForm.isEditing ? 'updated' : 'created'}.`, idField: 'slug' })}>
                        <Input placeholder="Article Title" value={newsForm.title} onChange={(e) => dispatchNewsForm({type: 'UPDATE_FIELD', field: 'title', value: e.target.value})} required />
                        <Textarea placeholder="Article Excerpt (Short summary)" value={newsForm.excerpt} onChange={(e) => dispatchNewsForm({type: 'UPDATE_FIELD', field: 'excerpt', value: e.target.value})} required />
                        <Textarea placeholder="Full Content (HTML allowed)" rows={6} value={newsForm.content} onChange={(e) => dispatchNewsForm({type: 'UPDATE_FIELD', field: 'content', value: e.target.value})} required />
                        <div><Label>Feature Image</Label><Input type="file" accept="image/*" onChange={(e) => dispatchNewsForm({type: 'UPDATE_FIELD', field: 'file', value: e.target.files?.[0]})} /></div>
                        <div className="flex justify-end gap-2">
                           {newsForm.isEditing && <Button type="button" variant="ghost" onClick={() => dispatchNewsForm({type: 'RESET_FORM', initialState: initialNewsState})}>Cancel Edit</Button>}
                           <Button type="submit">{newsForm.isEditing ? <Save className="mr-2"/> : <PlusCircle className="mr-2"/>}{newsForm.isEditing ? "Save Changes" : "Create Article"}</Button>
                        </div>
                    </form>
                </CardContent>
                <CardContent>
                    <Table>
                       <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {news.map(item => (
                                <TableRow key={item.slug}>
                                    <TableCell className="font-medium">{item.title}</TableCell>
                                    <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="ghost" size="icon" onClick={() => dispatchNewsForm({type: 'SET_EDITING', payload: item, id: item.slug})}><Edit className="h-4 w-4"/></Button>
                                        <Button variant="destructive" size="icon" onClick={() => handleDelete(item.slug, 'news_items', 'slug', item.image_url)}><Trash2 className="h-4 w-4"/></Button>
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
                <CardHeader><CardTitle>{courseForm.isEditing ? 'Edit Course' : 'Add New Course'}</CardTitle></CardHeader>
                <CardContent>
                   <form className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" onSubmit={(e) => handleFormSubmit({ event: e, formState: courseForm, tableName: 'courses', initialFormState: initialCourseState, dispatch: dispatchCourseForm, successMessage: `Course ${courseForm.isEditing ? 'updated' : 'added'}.`})}>
                       <Input placeholder="Course Code (e.g., CS101)" value={courseForm.code} onChange={e => dispatchCourseForm({type: 'UPDATE_FIELD', field: 'code', value: e.target.value})} required/>
                       <Input placeholder="Course Title" value={courseForm.title} onChange={e => dispatchCourseForm({type: 'UPDATE_FIELD', field: 'title', value: e.target.value})} required/>
                       <Select onValueChange={value => dispatchCourseForm({type: 'UPDATE_FIELD', field: 'lecturer_id', value: value})} value={courseForm.lecturer_id}>
                           <SelectTrigger><SelectValue placeholder="Assign Lecturer (Optional)" /></SelectTrigger>
                           <SelectContent>{lecturers.map(l => <SelectItem key={l.id} value={l.id}>{l.full_name}</SelectItem>)}</SelectContent>
                       </Select>
                       <Textarea className="sm:col-span-2 lg:col-span-3" placeholder="Short Description" value={courseForm.description} onChange={e => dispatchCourseForm({type: 'UPDATE_FIELD', field: 'description', value: e.target.value})} required/>
                       <Textarea className="sm:col-span-2 lg:col-span-3" placeholder="Full Description (HTML allowed)" rows={5} value={courseForm.fullDescription} onChange={e => dispatchCourseForm({type: 'UPDATE_FIELD', field: 'fullDescription', value: e.target.value})} required/>
                       <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                           {courseForm.isEditing && <Button type="button" variant="ghost" onClick={() => dispatchCourseForm({type: 'RESET_FORM', initialState: initialCourseState})}>Cancel Edit</Button>}
                           <Button type="submit">{courseForm.isEditing ? <Save className="mr-2"/> : <PlusCircle className="mr-2"/>}{courseForm.isEditing ? 'Save Changes' : 'Add Course'}</Button>
                       </div>
                   </form>
                </CardContent>
                <CardContent>
                    <Table>
                       <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Title</TableHead><TableHead>Lecturer</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {courses.map(course => (
                                <TableRow key={course.id}>
                                    <TableCell>{course.code}</TableCell>
                                    <TableCell className="font-medium">{course.title}</TableCell>
                                    <TableCell>{getLecturerName(course.lecturer_id)}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                       <Button variant="ghost" size="icon" onClick={() => dispatchCourseForm({type: 'SET_EDITING', payload: course, id: course.id})}><Edit className="h-4 w-4"/></Button>
                                       <Button variant="destructive" size="icon" onClick={() => handleDelete(course.id!, 'courses')}><Trash2 className="h-4 w-4"/></Button>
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
            <CardHeader><CardTitle>Gallery Management</CardTitle></CardHeader>
            <CardContent>
              <form className="grid sm:grid-cols-2 gap-4 items-end" onSubmit={handleGalleryUpload}>
                <div className="space-y-2">
                  <Label htmlFor="gallery-alt">Image Alt Text (for accessibility)</Label>
                  <Input id="gallery-alt" placeholder="e.g., Students collaborating in a lab" value={galleryForm.alt} onChange={e => dispatchGalleryForm({type:'UPDATE_FIELD', field:'alt', value: e.target.value})} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="gallery-hint">AI Hint (1-2 keywords)</Label>
                  <Input id="gallery-hint" placeholder="e.g., university event" value={galleryForm.hint} onChange={e => dispatchGalleryForm({type:'UPDATE_FIELD', field:'hint', value: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gallery-file">Image File</Label>
                  <Input id="gallery-file" type="file" accept="image/*" required ref={galleryImageInputRef} onChange={e => dispatchGalleryForm({type:'UPDATE_FIELD', field:'file', value: e.target.files?.[0]})} />
                </div>
                <Button type="submit" className="w-full sm:w-auto"><Upload className="mr-2" />Upload to Gallery</Button>
              </form>
            </CardContent>
            <CardContent>
              <h3 className="text-xl font-headline font-bold mb-4">Uploaded Images</h3>
              {gallery.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {gallery.map(image => (
                    <div key={image.id} className="relative group">
                      <Image src={image.src} alt={image.alt || ''} width={200} height={200} className="rounded-md object-cover w-full aspect-square" />
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4"/></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this image?</AlertDialogTitle>
                              <AlertDialogDescription>This action cannot be undone and will permanently remove the image from the gallery.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(image.id, 'gallery_images', 'id', image.src)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-muted-foreground">No images in the gallery yet.</p>}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Contact Page Information</CardTitle>
              <CardDescription>Update the contact details that appear on the public contact page.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSaveContactInfo}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="contact_address">Address</Label>
                  <Input id="contact_address" value={contactForm.contact_address} onChange={e => dispatchContactForm({type: 'UPDATE_FIELD', field: 'contact_address', value: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_phone">Phone Number</Label>
                  <Input id="contact_phone" value={contactForm.contact_phone} onChange={e => dispatchContactForm({type: 'UPDATE_FIELD', field: 'contact_phone', value: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact_email">Email Address</Label>
                  <Input id="contact_email" type="email" value={contactForm.contact_email} onChange={e => dispatchContactForm({type: 'UPDATE_FIELD', field: 'contact_email', value: e.target.value})} />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit"><Save className="mr-2" />Save Contact Info</Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}

    