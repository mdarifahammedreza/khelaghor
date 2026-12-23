"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { SearchInput } from "@/components/common/SearchInput";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequireRole } from "@/components/dashboard/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeleton } from "@/components/common/Skeletons";
import { useAdminTurfs, useSetTurfActive, type AdminTurf } from "@/hooks/useAdmin";
import { useDeleteTurf } from "@/hooks/useTurfs";
import { ApiError } from "@/lib/api";
import { formatPrice, SPORT_LABELS } from "@/lib/format";

const showError = (error: unknown) => toast.error(error instanceof ApiError ? error.message : "Update failed");

function TurfRow({ turf }: { turf: AdminTurf }) {
  const setActive = useSetTurfActive();
  const deleteTurf = useDeleteTurf();

  return (
    <TableRow>
      <TableCell className="whitespace-normal">
        <Link href={`/turfs/${turf.id}`} className="font-medium hover:underline">
          {turf.name}
        </Link>
        <p className="text-xs text-muted-foreground">
          {turf.area} · {SPORT_LABELS[turf.sport]}
        </p>
        <p className="text-xs text-muted-foreground sm:hidden">
          {formatPrice(turf.pricePerHour)} · {turf.isActive ? "Visible" : "Hidden"}
        </p>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <p>{turf.owner.name}</p>
        <p className="text-xs text-muted-foreground">{turf.owner.email}</p>
      </TableCell>
      <TableCell className="hidden sm:table-cell">{formatPrice(turf.pricePerHour)}</TableCell>
      <TableCell className="hidden sm:table-cell">{turf.isActive ? <Badge>Visible</Badge> : <Badge variant="secondary">Hidden</Badge>}</TableCell>
      <TableCell>
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={setActive.isPending}
            onClick={() =>
              setActive.mutate(
                { id: turf.id, isActive: !turf.isActive },
                { onSuccess: () => toast.success(turf.isActive ? "Turf hidden" : "Turf visible"), onError: showError },
              )
            }
          >
            {turf.isActive ? "Hide" : "Show"}
          </Button>
          <ConfirmDialog
            trigger={
              <Button size="sm" variant="destructive" disabled={deleteTurf.isPending}>
                Delete
              </Button>
            }
            title={`Delete ${turf.name}?`}
            description="This cannot be undone. Turfs with upcoming bookings can't be deleted."
            confirmLabel="Delete turf"
            onConfirm={() => deleteTurf.mutate(turf.id, { onSuccess: () => toast.success("Turf deleted"), onError: showError })}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}

function AllTurfs() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useAdminTurfs({ search, page });

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="All turfs" description="Every turf on the site, including hidden ones." />
      <SearchInput placeholder="Search name or area" onSearch={handleSearch} />
      {isLoading && <TableSkeleton columns={3} />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && <EmptyState title="No turfs found" />}
      {data && data.data.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Turf</TableHead>
                  <TableHead className="hidden md:table-cell">Owner</TableHead>
                  <TableHead className="hidden sm:table-cell">Price</TableHead>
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
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

export default function AdminTurfsPage() {
  return (
    <RequireRole roles={["ADMIN"]}>
      <AllTurfs />
    </RequireRole>
  );
}
