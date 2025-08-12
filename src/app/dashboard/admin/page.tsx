
"use client";

import AdminDashboardClient from "./AdminDashboardClient";

export type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  role: "student" | "lecturer" | "admin" | "owner";
};

export type Lecturer = {
  id: string;
  full_name: string;
};

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
