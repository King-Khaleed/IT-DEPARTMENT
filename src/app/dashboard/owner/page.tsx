
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef, useReducer } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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
const initialNewsState = { title: '', excerpt: '', content: '', file: null, imageUrl: '', isEditing: false, id: null };
const initialCourseState = { title: '', code: '', credits: 3, description: '', fullDescription: '', lecturer_id: '', isEditing: false, id: null };


export default function OwnerDashboardPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [loadingData, setLoadingData] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({});
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);

  // Form states managed by reducer
  const [staffForm, dispatchStaffForm] = useReducer(formReducer, initialStaffState);
  const [newsForm, dispatchNewsForm] = useReducer(formReducer, initialNewsState);
  const [courseForm, dispatchCourseForm] = useReducer(formReducer, initialCourseState);

  const galleryFileInputRef = useRef<HTMLInputElement>(null);
  const hodImageInputRef = useRef<HTMLInputElement>(null);
  const heroImageInputRef = useRef<HTMLInputElement>(null);
  const staffImageInputRef = useRef<HTMLInputElement>(null);
  const newsImageInputRef = useRef<HTMLInputElement>(null);

  const fetchAllData = async () => {
    setLoadingData(true);
    try {
        const [newsRes, galleryRes, staffRes, documentsRes, coursesRes, configRes, lecturersRes] = await Promise.all([
            supabase.from('news_items').select('*').order('date', { ascending: false }),
            supabase.from('gallery_images').select('*').order('created_at', { ascending: false }),
            supabase.from('staff_members').select('*'),
            supabase.from('documents').select('*').order('date', { ascending: false }),
            supabase.from('courses').select('*, profiles(full_name)'),
            supabase.from('site_config').select('*'),
            supabase.from('profiles').select('id, full_name').eq('role', 'lecturer')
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

        if(lecturersRes.error) { console.error("Error fetching lecturers", lecturersRes.error); } 
        else { setLecturers(lecturersRes.data || []); }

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
          const updates = ids.map(id => ({ id, value: siteConfig[id] }));
          const { error } = await supabase.from('site_config').upsert(updates);
          if (error) throw error;
          toast({ title: "Success!", description: "Homepage content has been updated." });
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
    
    let imageUrl = formState.imageUrl;
    if (formState.file && storage) {
        try {
            const filePath = `${storage.folder}/${formState.title?.replace(/\s+/g, '-') || 'file'}-${Date.now()}`;
            imageUrl = await handleImageUpload(formState.file, storage.bucket, filePath);
        } catch(error: any) {
            toast({ title: "Image Upload Failed", description: error.message, variant: 'destructive' });
            return;
        }
    }
    
    const { file, isEditing, id, ...dbData } = formState;
    if (imageUrl) dbData.imageUrl = imageUrl;
    dbData.slug = dbData.title.toLowerCase().replace(/\s+/g, '-').slice(0, 50);

    try {
        let error;
        if(isEditing) {
            const { error: updateError } = await supabase.from(tableName).update(dbData).eq(idField, id);
            error = updateError;
        } else {
            const { error: insertError } = await supabase.from(tableName).insert(dbData);
            error = insertError;
        }
        if (error) throw error;
        
        toast({ title: "Success!", description: successMessage });
        dispatch({ type: 'RESET_FORM', initialState: initialFormState });
        fetchAllData(); // Refresh data
    } catch (error: any) {
        toast({ title: "Operation Failed", description: error.message, variant: 'destructive' });
    }
  }
  
  const handleDelete = async (id: number | string, tableName: string, idField: string = 'id') => {
    try {
        const { error } = await supabase.from(tableName).delete().eq(idField, id);
        if (error) throw error;
        toast({ title: "Success", description: "Entry has been deleted." });
        fetchAllData();
    } catch(error: any) {
        toast({ title: "Deletion Failed", description: error.message, variant: "destructive" });
    }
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
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="news">News</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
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
                           <Button variant="destructive" size="icon" onClick={() => handleDelete(member.id!, 'staff_members')}><Trash2 className="h-4 w-4"/></Button>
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
                                        <Button variant="destructive" size="icon" onClick={() => handleDelete(item.slug, 'news_items', 'slug')}><Trash2 className="h-4 w-4"/></Button>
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
                                    <TableCell>{(course as any).profiles?.full_name || 'N/A'}</TableCell>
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
        
        {/* Other tabs remain as placeholders for now */}
        <TabsContent value="gallery" className="mt-4"><Card><CardHeader><CardTitle>Gallery Management</CardTitle></CardHeader></Card></TabsContent>
        <TabsContent value="documents" className="mt-4"><Card><CardHeader><CardTitle>Documents Management</CardTitle></CardHeader></Card></TabsContent>
        <TabsContent value="contact" className="mt-4"><Card><CardHeader><CardTitle>Contact Page Management</CardTitle></CardHeader></Card></TabsContent>
      </Tabs>
    </div>
  );
}

    