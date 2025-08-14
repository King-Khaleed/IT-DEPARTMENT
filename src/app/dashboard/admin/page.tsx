
"use client";

import AdminDashboardClient from "./AdminDashboardClient";
import type { Role } from '@/lib/user';

export type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  role: Role;
};

export type Lecturer = {
  id: string;
  full_name: string;
};

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
