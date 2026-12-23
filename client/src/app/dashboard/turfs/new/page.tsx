"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequireRole } from "@/components/dashboard/RequireRole";
import { TurfForm } from "@/components/turfs/TurfForm";
import { Card, CardContent } from "@/components/ui/card";
import { useCreateTurf } from "@/hooks/useTurfs";
import { ApiError } from "@/lib/api";
import type { TurfFormValues } from "@/lib/validators/turf";

export default function NewTurfPage() {
  const router = useRouter();
  const createTurf = useCreateTurf();

  const handleSubmit = async (values: TurfFormValues) => {
    try {
      await createTurf.mutateAsync(values);
      toast.success("Turf added");
      router.push("/dashboard/turfs");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not add turf");
      throw error;
    }
  };

  return (
    <RequireRole roles={["OWNER"]}>
      <div className="space-y-6">
        <PageHeader title="Add turf" description="Players will see it in the listing right away." />
        <Card>
          <CardContent>
            <TurfForm submitLabel="Add turf" onSubmit={handleSubmit} />
          </CardContent>
        </Card>
      </div>
    </RequireRole>
  );
}
