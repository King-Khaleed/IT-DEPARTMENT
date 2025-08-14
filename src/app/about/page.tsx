
"use client"
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";

// Placeholder data - this will be replaced by a Supabase query
const staffMembers = [
  { id: 1, name: 'Dr. Evelyn Reed', title: 'Head of Department', email: 'e.reed@university.edu', imageUrl: 'https://placehold.co/400x400.png' },
  { id: 2, name: 'John Carter', title: 'Lead Network Engineer', email: 'j.carter@university.edu', imageUrl: 'https://placehold.co/400x400.png' },
  { id: 3, name: 'Alice Wong', title: 'Senior Systems Analyst', email: 'a.wong@university.edu', imageUrl: 'https://placehold.co/400x400.png' },
  { id: 4, name: 'Michael Davis', title: 'IT Support Specialist', email: 'm.davis@university.edu', imageUrl: 'https://placehold.co/400x400.png' },
];

const content = {
  mission_statement: 'To deliver reliable, secure, and innovative technology services that support the academic, research, and administrative functions of the university.',
  vision_statement: 'To be a strategic partner and a leader in leveraging technology to foster an environment of academic excellence and innovation.',
  about_history: 'Founded alongside the university in 1985, the IT Department began as a small team managing a handful of computer labs. Over the decades, we have grown in lockstep with the rapid evolution of technology. From the dial-up era to today\'s high-speed fiber optic network, our department has been at the forefront of integrating new technologies into the campus experience. We have pioneered e-learning initiatives, built a robust and secure network infrastructure, and empowered countless students and researchers with the tools they need to succeed. Our history is one of continuous adaptation and unwavering commitment to service.'
};

export default function AboutPage() {
  const loading = false; // Set to false to show placeholder data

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
              <p className="text-muted-foreground leading-relaxed">
                {content.about_history}
              </p>
            </div>
            <div className="rounded-lg overflow-hidden shadow-lg">
              <Image
                src="https://placehold.co/800x600.png"
                alt="Vintage computer lab"
                data-ai-hint="old computers"
                width={800}
                height={600}
                className="w-full h-full object-cover"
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
                  <p className="text-muted-foreground">
                    {content.mission_statement}
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-headline font-bold mb-2">Our Vision</h3>
                  <p className="text-muted-foreground">
                    {content.vision_statement}
                  </p>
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
              {staffMembers.map((member) => (
                <Card key={member.id} className="text-center p-6 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-transform duration-300">
                  <Avatar className="w-24 h-24 mx-auto mb-4 ring-4 ring-primary/20">
                    <AvatarImage src={member.imageUrl} alt={member.name} data-ai-hint="professional headshot"/>
                    <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold">{member.name}</h3>
                  <p className="text-primary">{member.title}</p>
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
