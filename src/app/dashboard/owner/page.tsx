
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { galleryImages, newsItems, staffMembers, timetables, newsletters } from "@/lib/data";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from "next/image";
import { FileUp, Trash2, Edit, PlusCircle } from "lucide-react";

export default function OwnerDashboardPage() {
  const { profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && profile?.role !== 'owner') {
      router.push('/dashboard');
    }
  }, [profile, loading, router]);

  if (loading || !profile || profile.role !== 'owner') {
    return <div className="flex justify-center items-center h-64"><p>Loading or not authorized...</p></div>;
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
                  <Input id="hero-title" defaultValue="Welcome to the IT Department" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hero-subtitle">Hero Subtitle</Label>
                  <Textarea id="hero-subtitle" defaultValue="Empowering our university with technology, innovation, and unwavering support." />
                </div>
                <Button>
                  <FileUp className="mr-2 h-4 w-4" /> Change Hero Image
                </Button>
              </div>

              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-semibold">Head of Department (HOD) Section</h3>
                <div className="space-y-2">
                  <Label htmlFor="hod-name">HOD Name</Label>
                  <Input id="hod-name" defaultValue="Dr. Evelyn Reed" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hod-bio">HOD Bio</Label>
                  <Textarea id="hod-bio" defaultValue='"It is my pleasure to welcome you..."' />
                </div>
                 <Button>
                  <FileUp className="mr-2 h-4 w-4" /> Change HOD Image
                </Button>
              </div>

              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-semibold">Mission & Vision</h3>
                <div className="space-y-2">
                  <Label htmlFor="mission-text">Mission Statement</Label>
                  <Textarea id="mission-text" defaultValue="To deliver reliable, secure, and innovative technology services..." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vision-text">Vision Statement</Label>
                  <Textarea id="vision-text" defaultValue="To be a strategic partner and a leader in leveraging technology..." />
                </div>
              </div>
            </CardContent>
             <CardFooter>
              <Button>Save Homepage Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Gallery Management */}
        <TabsContent value="gallery" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Gallery Management</CardTitle>
              <CardDescription>Upload or delete images from your gallery.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-6">
                <Button>
                  <FileUp className="mr-2 h-4 w-4" /> Upload New Image
                </Button>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete Selected
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {galleryImages.slice(0, 6).map(img => (
                  <div key={img.id} className="relative group">
                    <Image src={img.src} alt={img.alt} width={200} height={200} className="rounded-md object-cover aspect-square"/>
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4"/></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* News Management */}
        <TabsContent value="news" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>News Management</CardTitle>
              <CardDescription>Create, edit, or delete news articles.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="mb-6">
                <PlusCircle className="mr-2 h-4 w-4" /> Add News Post
              </Button>
              <div className="space-y-4">
                {newsItems.map(item => (
                  <div key={item.slug} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-sm text-muted-foreground">Published: {item.date}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon"><Edit className="h-4 w-4" /></Button>
                      <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Page Management */}
        <TabsContent value="about" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>About Page Management</CardTitle>
              <CardDescription>Edit content on the "About Us" page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
               <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-semibold">History Section</h3>
                  <Textarea defaultValue="Founded alongside the university in 1985..." rows={6}/>
               </div>
               <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-semibold">Staff Management</h3>
                <div className="space-y-4">
                  {staffMembers.map(staff => (
                    <div key={staff.email} className="flex items-center gap-4 p-2 border rounded-lg">
                      <Image src={staff.imageUrl} alt={staff.name} width={50} height={50} className="rounded-full" />
                      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Input defaultValue={staff.name} />
                         <Input defaultValue={staff.title} />
                      </div>
                       <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </div>
                  ))}
                </div>
                 <Button className="mt-4">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Staff Member
                </Button>
               </div>
            </CardContent>
            <CardFooter>
              <Button>Save About Page Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Contact Page Management */}
        <TabsContent value="contact" className="mt-4">
           <Card>
            <CardHeader>
              <CardTitle>Contact Page Management</CardTitle>
              <CardDescription>Update contact details and location.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" defaultValue="123 University Drive, Knowledge City, 54321" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" defaultValue="(123) 456-7890" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Support Email</Label>
                <Input id="email" defaultValue="it-support@university.edu" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maps-embed">Google Maps Embed Code</Label>
                <Textarea id="maps-embed" placeholder="<iframe src=...>" />
              </div>
            </CardContent>
            <CardFooter>
              <Button>Save Contact Details</Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Documents Management */}
        <TabsContent value="documents" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Documents Management</CardTitle>
              <CardDescription>Upload and manage newsletters and timetables.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h3 className="font-semibold mb-2">Newsletters</h3>
                     <Button className="mb-4">
                        <FileUp className="mr-2 h-4 w-4" /> Upload Newsletter PDF
                    </Button>
                    <div className="space-y-2">
                        {newsletters.map(doc => (
                            <div key={doc.title} className="flex items-center justify-between p-2 border rounded-lg">
                                <p>{doc.title} ({doc.date})</p>
                                <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4"/></Button>
                            </div>
                        ))}
                    </div>
                </div>
                 <div>
                    <h3 className="font-semibold mb-2">Timetables</h3>
                     <Button className="mb-4">
                        <FileUp className="mr-2 h-4 w-4" /> Upload Timetable PDF
                    </Button>
                    <div className="space-y-2">
                        {timetables.map(doc => (
                            <div key={doc.title} className="flex items-center justify-between p-2 border rounded-lg">
                                <p>{doc.title} ({doc.date})</p>
                                <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4"/></Button>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
