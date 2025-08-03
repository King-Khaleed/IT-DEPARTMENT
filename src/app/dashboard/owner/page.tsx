"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ImageIcon, Text, GalleryVertical, Cog } from "lucide-react";
import { useAuth } from "@/contexts/mockAuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function OwnerDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role !== 'owner') {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading || user?.role !== 'owner') {
    return <div>Loading or not authorized...</div>;
  }

  const ownerActions = [
    { title: "Update Hero Image", description: "Change the main banner on the homepage.", icon: <ImageIcon className="w-8 h-8 text-primary" /> },
    { title: "Edit Mission/Vision", description: "Update the department's core text.", icon: <Text className="w-8 h-8 text-primary" /> },
    { title: "Manage Gallery", description: "Add or remove images from the gallery.", icon: <GalleryVertical className="w-8 h-8 text-primary" /> },
    { title: "Access Admin Panel", description: "Go to the main site settings.", icon: <Cog className="w-8 h-8 text-primary" /> },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, Site Owner</h2>
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {ownerActions.map((action) => (
          <Card key={action.title} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center gap-4">
              {action.icon}
              <div>
                <CardTitle>{action.title}</CardTitle>
                <CardDescription>{action.description}</CardDescription>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
