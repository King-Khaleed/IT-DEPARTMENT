
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { FileUp, Trash2, Edit, PlusCircle, Save } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { GalleryImage, NewsItem, StaffMember, Document } from "@/lib/data";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type SiteConfig = {
  [key: string]: string;
};

export default function OwnerDashboardPage() {
  const { profile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [newsletters, setNewsletters] = useState<Document[]>([]);
  const [timetables, setTimetables] = useState<Document[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({});

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [newsRes, galleryRes, staffRes, newslettersRes, timetablesRes, configRes] = await Promise.all([
        supabase.from('news_items').select('*').order('date', { ascending: false }),
        supabase.from('gallery_images').select('*').order('created_at', { ascending: false }),
        supabase.from('staff_members').select('*'),
        supabase.from('documents').select('*').eq('type', 'newsletter').order('date', { ascending: false }),
        supabase.from('documents').select('*').eq('type', 'timetable').order('date', { ascending: false }),
        supabase.from('site_config').select('*')
      ]);

      if (newsRes.error) throw newsRes.error;
      if (galleryRes.error) throw galleryRes.error;
      if (staffRes.error) throw staffRes.error;
      if (newslettersRes.error) throw newslettersRes.error;
      if (timetablesRes.error) throw timetablesRes.error;
      if (configRes.error) throw configRes.error;
      
      setNews(newsRes.data || []);
      setGallery(galleryRes.data || []);
      setStaff(staffRes.data || []);
      setNewsletters(newslettersRes.data || []);
      setTimetables(timetablesRes.data || []);

      const configObject = (configRes.data || []).reduce((acc, item) => {
        acc[item.id] = item.value;
        return acc;
      }, {} as SiteConfig);
      setSiteConfig(configObject);

    } catch (error: any) {
      console.error("Error fetching dashboard data:", error);
      toast({ title: "Error fetching data", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && profile?.role !== 'owner') {
      router.push('/dashboard');
    }
    if (profile?.role === 'owner') {
      fetchAllData();
    }
  }, [profile, authLoading, router]);

  const handleConfigChange = (id: string, value: string) => {
    setSiteConfig(prev => ({ ...prev, [id]: value }));
  };

  const saveSiteConfig = async (ids: string[]) => {
    try {
      const updates = ids.map(id => ({ id, value: siteConfig[id] }));
      const { error } = await supabase.from('site_config').upsert(updates);
      if (error) throw error;
      toast({ title: "Success", description: "Homepage content updated successfully." });
    } catch (error: any) {
      toast({ title: "Save Failed", description: error.message, variant: "destructive" });
    }
  };
  
  const handleImageUpload = async (file: File, bucket: string, id: string, pathPrefix: string = '') => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${pathPrefix}${Date.now()}.${fileExt}`;
    try {
        const { error: uploadError } = await supabase.storage.from(bucket).upload(fileName, file);
        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
        const publicUrl = data.publicUrl;

        await handleConfigChange(id, publicUrl);
        await saveSiteConfig([id]);

        toast({ title: "Image Uploaded", description: "Image successfully updated." });
    } catch (error: any) {
        toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    }
  };

  if (authLoading || loading || profile?.role !== 'owner') {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-bold font-headline">Welcome, Site Owner</h2>
        <p className="text-muted-foreground">Manage your website content from this central dashboard.</p>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, Site Owner</h2>
      <p className="text-muted-foreground">Manage your website content from this central dashboard.</p>
      
      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="news">News</TabsTrigger>
          <TabsTrigger value="about">About Page</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>
        
        {/* Homepage Management */}
        <TabsContent value="homepage" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Homepage Management</CardTitle>
              <CardDescription>Update the main sections of your homepage.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-semibold">Hero Section</h3>
                <div className="space-y-2">
                  <Label htmlFor="hero-title">Hero Title</Label>
                  <Input id="hero-title" value={siteConfig.hero_title || ''} onChange={(e) => handleConfigChange('hero_title', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hero-subtitle">Hero Subtitle</Label>
                  <Textarea id="hero-subtitle" value={siteConfig.hero_subtitle || ''} onChange={(e) => handleConfigChange('hero_subtitle', e.target.value)} />
                </div>
                <div className="flex items-center gap-4">
                    <Button onClick={() => document.getElementById('hero-image-upload')?.click()}>
                        <FileUp className="mr-2 h-4 w-4" /> Change Hero Image
                    </Button>
                    <Input id="hero-image-upload" type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'gallery', 'hero_image_url', 'hero/')} />
                    <Image src={siteConfig.hero_image_url} alt="Hero preview" width={100} height={56} className="rounded-md object-cover" />
                </div>
                <Button onClick={() => saveSiteConfig(['hero_title', 'hero_subtitle'])}>
                  <Save className="mr-2 h-4 w-4" /> Save Hero Section
                </Button>
              </div>

              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-semibold">Head of Department (HOD) Section</h3>
                <div className="space-y-2">
                  <Label htmlFor="hod-name">HOD Name</Label>
                  <Input id="hod-name" value={siteConfig.hod_name || ''} onChange={(e) => handleConfigChange('hod_name', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hod-bio">HOD Bio</Label>
                  <Textarea id="hod-bio" value={siteConfig.hod_bio || ''} onChange={(e) => handleConfigChange('hod_bio', e.target.value)} rows={5} />
                </div>
                <div className="flex items-center gap-4">
                    <Button onClick={() => document.getElementById('hod-image-upload')?.click()}>
                        <FileUp className="mr-2 h-4 w-4" /> Change HOD Image
                    </Button>
                    <Input id="hod-image-upload" type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'gallery', 'hod_image_url', 'hod/')} />
                    <Image src={siteConfig.hod_image_url} alt="HOD preview" width={80} height={80} className="rounded-full object-cover" />
                </div>
                 <Button onClick={() => saveSiteConfig(['hod_name', 'hod_bio'])}>
                  <Save className="mr-2 h-4 w-4" /> Save HOD Section
                </Button>
              </div>

              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-semibold">Mission & Vision</h3>
                <div className="space-y-2">
                  <Label htmlFor="mission-text">Mission Statement</Label>
                  <Textarea id="mission-text" value={siteConfig.mission_statement || ''} onChange={(e) => handleConfigChange('mission_statement', e.target.value)} rows={4} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vision-text">Vision Statement</Label>
                  <Textarea id="vision-text" value={siteConfig.vision_statement || ''} onChange={(e) => handleConfigChange('vision_statement', e.target.value)} rows={4} />
                </div>
                <Button onClick={() => saveSiteConfig(['mission_statement', 'vision_statement'])}>
                  <Save className="mr-2 h-4 w-4" /> Save Mission & Vision
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gallery" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Gallery Management</CardTitle>
              <CardDescription>Upload or delete images from your gallery.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Gallery management logic here */}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="news" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>News Management</CardTitle>
              <CardDescription>Create, edit, or delete news articles.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* News management logic here */}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="about" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>About Page Management</CardTitle>
              <CardDescription>Edit content on the "About Us" page.</CardDescription>
            </CardHeader>
            <CardContent>
               {/* Staff management logic here */}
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
              <Button onClick={() => saveSiteConfig(['contact_address', 'contact_phone', 'contact_email'])}>Save Contact Details</Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="documents" className="mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>Documents Management</CardTitle>
                    <CardDescription>Upload and manage newsletters and timetables.</CardDescription>
                </CardHeader>
                <CardContent>
                    {/* Document management logic here */}
                </CardContent>
            </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}

    