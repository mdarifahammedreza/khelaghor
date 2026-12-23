"use client";

import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";

type HealthResponse = { ok: boolean; time: string };

// Small badge that shows whether the Express API is reachable through the Next.js rewrite.
export function ApiStatus() {
  const { isLoading, isError } = useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch<HealthResponse>("/health"),
  });

  if (isLoading) return <Badge variant="secondary">Checking API...</Badge>;
  if (isError) return <Badge variant="destructive">API not reachable</Badge>;
  return <Badge>API connected</Badge>;
}
