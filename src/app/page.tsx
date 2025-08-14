
"use client"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wifi, Laptop, Users, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

// Placeholder data
const content = {
  hero_title: 'Welcome to the IT Department',
  hero_subtitle: 'Empowering our university with technology, innovation, and unwavering support.',
  hero_image_url: 'https://placehold.co/1920x1080.png',
  hod_name: 'Dr. Evelyn Reed',
  hod_bio: 'It is my pleasure to welcome you to the IT Department\'s official portal. Our mission is to provide cutting-edge technology and reliable support to empower our students, faculty, and staff. We are committed to fostering an environment of innovation and academic excellence through technology. Explore our services and resources, and please do not hesitate to reach out to our team for assistance.',
  hod_image_url: 'https://placehold.co/600x600.png',
  mission_statement: 'To deliver reliable, secure, and innovative technology services that support the academic, research, and administrative functions of the university.',
  vision_statement: 'To be a strategic partner and a leader in leveraging technology to foster an environment of academic excellence and innovation.'
};

export default function Home() {
  const loading = false; // Set to false to show placeholder data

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
            src={content.hero_image_url}
            alt="University Campus"
            data-ai-hint="university campus"
            fill
            style={{objectFit: 'cover'}}
            className="absolute z-0 opacity-30"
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
                <div className="md:w-1/3">
                    {loading ? <Skeleton className="w-full h-full min-h-[300px]"/> :
                        <Image
                            src={content.hod_image_url}
                            data-ai-hint="department head"
                            alt="Head of Department"
                            width={600}
                            height={600}
                            className="h-full w-full object-cover"
                        />
                    }
                </div>
                <div className="md:w-2/3 p-8 md:p-12 flex flex-col justify-center">
                  <h2 className="text-3xl font-headline font-bold mb-4">Message from the HOD</h2>
                  {loading ? <Skeleton className="h-24 w-full mb-4"/> :
                    <p className="text-muted-foreground mb-4">
                        {content.hod_bio}
                    </p>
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
