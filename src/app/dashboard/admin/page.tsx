"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, BookPlus, FileCheck } from "lucide-react";
import { useAuth } from "@/contexts/mockAuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role !== 'admin') {
      // Redirect to a generic dashboard or a not-authorized page
      // For now, redirecting to the main dashboard page
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading || user?.role !== 'admin') {
    // You can render a loading spinner or a placeholder here
    return <div>Loading or not authorized...</div>;
  }

  const adminActions = [
    { title: "Manage Users", description: "Add, remove, or edit user roles.", icon: <Users className="w-8 h-8 text-primary" /> },
    { title: "Create/Edit Courses", description: "Update the university course catalog.", icon: <BookPlus className="w-8 h-8 text-primary" /> },
    { title: "View Submissions", description: "Review forms and applications.", icon: <FileCheck className="w-8 h-8 text-primary" /> },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Welcome, Admin</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {adminActions.map((action) => (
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
