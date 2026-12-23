"use client";

import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequireRole } from "@/components/dashboard/RequireRole";
import { TurfForm } from "@/components/turfs/TurfForm";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTurf, useUpdateTurf } from "@/hooks/useTurfs";
import { ApiError } from "@/lib/api";
import type { TurfFormValues } from "@/lib/validators/turf";

function EditTurf({ id }: { id: string }) {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useTurf(id);
  const updateTurf = useUpdateTurf(id);

  const handleSubmit = async (values: TurfFormValues) => {
    try {
      await updateTurf.mutateAsync(values);
      toast.success("Turf updated");
      router.push("/dashboard/turfs");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update turf");
      throw error;
    }
  };

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError || !data) return <ErrorState error={error} onRetry={() => refetch()} />;

  const turf = data.data;
  const defaultValues: TurfFormValues = {
    name: turf.name,
    description: turf.description,
    area: turf.area,
    address: turf.address,
    sport: turf.sport,
    pricePerHour: turf.pricePerHour,
    openHour: turf.openHour,
    closeHour: turf.closeHour,
    images: turf.images,
  };

  return (
    <div className="space-y-6">
      <PageHeader title={`Edit ${turf.name}`} />
      <Card>
        <CardContent>
          <TurfForm defaultValues={defaultValues} submitLabel="Save changes" onSubmit={handleSubmit} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function EditTurfPage() {
  const params = useParams<{ id: string }>();

  return (
    <RequireRole roles={["OWNER"]}>
      <EditTurf id={params.id} />
    </RequireRole>
  );
}
