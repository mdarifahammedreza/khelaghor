"use client";

import { useAuth } from "@/providers/AuthProvider";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <p className="p-8 text-muted-foreground">Loading...</p>;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
      <p className="text-muted-foreground">You are logged in as {user?.role}.</p>
    </section>
  );
}
