
import { fetchAdminDashboardData } from "@/lib/admin-actions";
import AdminDashboardClient from "./AdminDashboardClient";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  role: "student" | "lecturer" | "admin";
};

export type Lecturer = {
  id: string;
  full_name: string;
};

export default async function AdminDashboardPage() {
  const { users, courses, documents, lecturers } =
    await fetchAdminDashboardData();

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline">Admin Dashboard</h2>

      <Tabs defaultValue="users">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users">Manage Users</TabsTrigger>
          <TabsTrigger value="courses">Manage Courses</TabsTrigger>
          <TabsTrigger value="documents">Manage Documents</TabsTrigger>
        </TabsList>

        <AdminDashboardClient
          initialUsers={users}
          initialCourses={courses}
          initialDocuments={documents}
          initialLecturers={lecturers}
        >
          {/* TabsContent is now rendered inside the client component */}
        </AdminDashboardClient>
      </Tabs>
    </div>
  );
}
