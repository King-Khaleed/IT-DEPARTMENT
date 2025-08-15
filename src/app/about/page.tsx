
"use client"
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface SiteConfig {
  mission_statement: string;
  vision_statement: string;
  about_history: string;
}

interface StaffMember {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: string;
}

export default function AboutPage() {
  const [content, setContent] = useState<Partial<SiteConfig>>({});
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const { data: configData, error: configError } = await supabase.from('site_config').select('id, value');
      const { data: staffData, error: staffError } = await supabase.from('profiles').select('*').eq('role', 'staff');
      
      if (configError) console.error("Error fetching site config:", configError);
      if (staffError) console.error("Error fetching staff:", staffError);

      if (configData) {
        const config = configData.reduce((acc, item) => {
          acc[item.id as keyof SiteConfig] = item.value ?? '';
          return acc;
        }, {} as Partial<SiteConfig>);
        setContent(config);
      }

      if (staffData) {
        setStaff(staffData as StaffMember[]);
      }
      
      setLoading(false);
    }
    fetchData();
  }, []);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="bg-background">
      <header className="bg-primary text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-headline">About the IT Department</h1>
          <p className="mt-4 text-lg max-w-3xl mx-auto">
            Learn about our history, our goals, and the dedicated team that keeps the university's technology running.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        {/* History Section */}
        <section className="mb-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-headline font-bold mb-4">Our History</h2>
              {loading ? <Skeleton className="h-32 w-full" /> : 
                <p className="text-muted-foreground leading-relaxed">
                  {content.about_history}
                </p>
              }
            </div>
            <div className="rounded-lg overflow-hidden shadow-lg h-80 relative">
              <Image
                src="/images/history-computer-lab.jpg"
                alt="Vintage computer lab"
                data-ai-hint="vintage computer"
                fill
                style={{objectFit: 'cover'}}
                className="w-full h-full"
              />
            </div>
          </div>
        </section>

        {/* Mission and Vision */}
        <section className="mb-16">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-headline font-bold mb-2">Our Mission</h3>
                   {loading ? <Skeleton className="h-20 w-full" /> : 
                      <p className="text-muted-foreground">
                        {content.mission_statement}
                      </p>
                   }
                </CardContent>
              </Card>
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-headline font-bold mb-2">Our Vision</h3>
                  {loading ? <Skeleton className="h-20 w-full" /> : 
                    <p className="text-muted-foreground">
                      {content.vision_statement}
                    </p>
                  }
                </CardContent>
              </Card>
            </div>
        </section>

        {/* Faculty and Staff Section */}
        <section>
          <div className="text-center">
            <h2 className="text-3xl font-headline font-bold mb-4">Meet Our Team</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-12">
              Our department is powered by a team of skilled and passionate professionals dedicated to supporting the university's mission.
            </p>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                    <Skeleton className="w-24 h-24 rounded-full"/>
                    <Skeleton className="h-6 w-3/4"/>
                    <Skeleton className="h-4 w-1/2"/>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {staff.map((member) => (
                <Card key={member.id} className="text-center p-6 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-transform duration-300">
                  <Avatar className="w-24 h-24 mx-auto mb-4 ring-4 ring-primary/20">
                    <AvatarImage src={member.avatar_url ?? undefined} alt={member.full_name} data-ai-hint="professional headshot"/>
                    <AvatarFallback>{getInitials(member.full_name)}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold">{member.full_name}</h3>
                  <p className="text-primary capitalize">{member.role}</p>
                  <p className="text-sm text-muted-foreground mt-2">{member.email}</p>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
