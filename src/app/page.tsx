
"use client"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wifi, Laptop, Users, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface SiteConfig {
  hero_title: string;
  hero_subtitle: string;
  hod_name: string;
  hod_bio: string;
  mission_statement: string;
  vision_statement: string;
}

export default function Home() {
  const [content, setContent] = useState<Partial<SiteConfig>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContent() {
      setLoading(true);
      const { data, error } = await supabase.from('site_config').select('id, value');
      if (error) {
        console.error("Error fetching site config:", error);
      } else {
        const config = data.reduce((acc, item) => {
          acc[item.id as keyof SiteConfig] = item.value ?? '';
          return acc;
        }, {} as Partial<SiteConfig>);
        setContent(config);
      }
      setLoading(false);
    }
    fetchContent();
  }, []);

  const services = [
    {
      icon: <Wifi className="h-10 w-10 text-primary" />,
      title: "Campus-wide WiFi",
      description: "Seamless and high-speed internet access across the entire campus.",
    },
    {
      icon: <Laptop className="h-10 w-10 text-primary" />,
      title: "Computer Labs",
      description: "State-of-the-art labs equipped with the latest software and hardware.",
    },
    {
      icon: <Users className="h-10 w-10 text-primary" />,
      title: "Technical Support",
      description: "Friendly and efficient helpdesk for all your technical issues.",
    },
    {
      icon: <ShieldCheck className="h-10 w-10 text-primary" />,
      title: "Cyber Security",
      description: "Protecting the university's digital assets and user data.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-[60vh] min-h-[400px] w-full flex items-center justify-center text-center text-white bg-slate-800">
          <Image
            src="/images/hero-background.jpg"
            alt="University Campus"
            data-ai-hint="university campus"
            fill
            style={{objectFit: 'cover'}}
            className="absolute z-0 opacity-30"
            priority
          />
          <div className="z-10 p-4">
            {loading ? <Skeleton className="h-14 w-96 mb-4"/> : 
                <h1 className="text-4xl md:text-6xl font-bold font-headline mb-4">
                {content.hero_title}
                </h1>
            }
            {loading ? <Skeleton className="h-6 w-full max-w-3xl mx-auto mb-8"/> :
                <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8">
                {content.hero_subtitle}
                </p>
            }
            <Button asChild size="lg">
              <Link href="/about">Learn More</Link>
            </Button>
          </div>
        </section>

        {/* HOD Message Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <Card className="overflow-hidden shadow-lg border-none">
              <div className="md:flex">
                <div className="md:w-1/3 relative min-h-[300px]">
                    {loading ? <Skeleton className="w-full h-full"/> :
                        <Image
                            src="/images/hod-portrait.jpeg"
                            data-ai-hint="professional headshot"
                            alt="Head of Department"
                            fill
                            style={{objectFit: 'cover'}}
                            className="h-full w-full"
                        />
                    }
                </div>
                <div className="md:w-2/3 p-8 md:p-12 flex flex-col justify-center">
                  <h2 className="text-3xl font-headline font-bold mb-4">Message from the HOD</h2>
                  {loading ? <Skeleton className="h-24 w-full mb-4"/> :
                    <blockquote className="text-muted-foreground mb-4 border-l-4 border-primary pl-4 italic">
                        {content.hod_bio}
                    </blockquote>
                  }
                   {loading ? <Skeleton className="h-6 w-48"/> :
                    <>
                        <p className="font-bold text-lg">{content.hod_name}</p>
                        <p className="text-sm text-muted-foreground">Head of Department, Information Technology</p>
                    </>
                  }
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Mission & Vision Section */}
        <section className="py-16 bg-secondary">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline">Our Mission</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {content.mission_statement}
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline">Our Vision</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {content.vision_statement}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-headline font-bold mb-2">Our Services</h2>
            <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">
              We provide a wide range of services to ensure the smooth technological operation of our campus.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {services.map((service, index) => (
                <Card key={index} className="text-center p-6 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-transform duration-300">
                  <div className="flex justify-center mb-4">{service.icon}</div>
                  <h3 className="text-xl font-bold mb-2">{service.title}</h3>
                  <p className="text-muted-foreground">{service.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
