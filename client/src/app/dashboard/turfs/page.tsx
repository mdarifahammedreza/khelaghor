"use client";

import Link from "next/link";
import { EyeIcon, EyeOffIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequireRole } from "@/components/dashboard/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeleton } from "@/components/common/Skeletons";
import { useDeleteTurf, useOwnerTurfs, useUpdateTurf } from "@/hooks/useTurfs";
import { ApiError } from "@/lib/api";
import { formatHour, formatPrice, SPORT_LABELS } from "@/lib/format";
import type { Turf } from "@/types";

function TurfRow({ turf }: { turf: Turf }) {
  const updateTurf = useUpdateTurf(turf.id);
  const deleteTurf = useDeleteTurf();

  const toggleActive = () => {
    updateTurf.mutate(
      { isActive: !turf.isActive },
      {
        onSuccess: () => toast.success(turf.isActive ? "Turf hidden from players" : "Turf is visible again"),
        onError: (error) => toast.error(error instanceof ApiError ? error.message : "Update failed"),
      },
    );
  };

  const remove = () => {
    deleteTurf.mutate(turf.id, {
      onSuccess: () => toast.success("Turf deleted"),
      onError: (error) => toast.error(error instanceof ApiError ? error.message : "Delete failed"),
    });
  };

  return (
    <TableRow>
      <TableCell className="whitespace-normal">
        <Link href={`/turfs/${turf.id}`} className="font-medium hover:underline">
          {turf.name}
        </Link>
        <p className="text-xs text-muted-foreground">{turf.area}</p>
        {/* On phones the hidden columns are shown here instead. */}
        <p className="text-xs text-muted-foreground sm:hidden">
          {SPORT_LABELS[turf.sport]} · {turf._count?.bookings ?? 0} bookings · {turf.isActive ? "Visible" : "Hidden"}
        </p>
      </TableCell>
      <TableCell className="hidden sm:table-cell">{SPORT_LABELS[turf.sport]}</TableCell>
      <TableCell>{formatPrice(turf.pricePerHour)}</TableCell>
      <TableCell className="hidden whitespace-nowrap xl:table-cell">
        {formatHour(turf.openHour)} - {formatHour(turf.closeHour)}
      </TableCell>
      <TableCell className="hidden sm:table-cell">{turf._count?.bookings ?? 0}</TableCell>
      <TableCell className="hidden sm:table-cell">
        {turf.isActive ? <Badge>Visible</Badge> : <Badge variant="secondary">Hidden</Badge>}
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" aria-label={turf.isActive ? "Hide turf" : "Show turf"} onClick={toggleActive} disabled={updateTurf.isPending}>
            {turf.isActive ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
          <Button variant="ghost" size="icon" aria-label="Edit turf" asChild>
            <Link href={`/dashboard/turfs/${turf.id}/edit`}>
              <PencilIcon />
            </Link>
          </Button>
          <ConfirmDialog
            trigger={
              <Button variant="ghost" size="icon" aria-label="Delete turf" disabled={deleteTurf.isPending}>
                <Trash2Icon className="text-destructive" />
              </Button>
            }
            title={`Delete ${turf.name}?`}
            description="This cannot be undone. Turfs with upcoming bookings can't be deleted; hide them instead."
            confirmLabel="Delete turf"
            onConfirm={remove}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}

function MyTurfs() {
  const { data, isLoading, isError, error, refetch } = useOwnerTurfs();

  return (
    <div className="space-y-6">
      <PageHeader
        title="My turfs"
        description="Add, edit, hide or delete your turfs."
        action={
          <Button asChild>
            <Link href="/dashboard/turfs/new">
              <PlusIcon /> Add turf
            </Link>
          </Button>
        }
      />
      {isLoading && <TableSkeleton columns={3} />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && (
        <EmptyState
          title="You have no turfs yet"
          description="Add your first turf so players can book it."
          action={
            <Button asChild>
              <Link href="/dashboard/turfs/new">Add turf</Link>
            </Button>
          }
        />
      )}
      {data && data.data.length > 0 && (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Turf</TableHead>
                <TableHead className="hidden sm:table-cell">Sport</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="hidden xl:table-cell">Hours</TableHead>
                <TableHead className="hidden sm:table-cell">Bookings</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((turf) => (
                <TurfRow key={turf.id} turf={turf} />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default function OwnerTurfsPage() {
  return (
    <RequireRole roles={["OWNER"]}>
      <MyTurfs />
    </RequireRole>
  );
}
