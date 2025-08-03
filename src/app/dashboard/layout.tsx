"use client";

import { AuthProvider } from "@/contexts/mockAuthContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div className="bg-background">
        <header className="bg-secondary py-10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold font-headline">Dashboard</h1>
          </div>
        </header>
        <main className="container mx-auto px-4 py-12">
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}
