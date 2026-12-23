"use client";

import type { ReactNode } from "react";
import { ShieldAlertIcon } from "lucide-react";

import { useAuth } from "@/providers/AuthProvider";
import type { Role } from "@/types";

// Hides a page from the wrong role. This is only for a nice UI: the server checks the role on every API call.
export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border p-10 text-center">
        <ShieldAlertIcon className="size-10 text-destructive" />
        <p className="font-semibold">Not allowed</p>
        <p className="text-sm text-muted-foreground">This page is not available for your role.</p>
      </div>
    );
  }

  return <>{children}</>;
}
