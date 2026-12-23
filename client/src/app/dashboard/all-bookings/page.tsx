"use client";

import { useState } from "react";
import { toast } from "sonner";

import { BookingCard } from "@/components/bookings/BookingCard";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { StatusTabs } from "@/components/bookings/StatusTabs";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequireRole } from "@/components/dashboard/RequireRole";
import { Button } from "@/components/ui/button";
import { BookingListSkeleton } from "@/components/common/Skeletons";
import { useAdminBookings, useAdminCancelBooking } from "@/hooks/useAdmin";
import { ApiError } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types";

const TABS: { value: BookingStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "APPROVED", label: "Approved" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

// Admin may cancel PENDING, PAID or APPROVED (same as the server's transitions map).
const CANCELLABLE: BookingStatus[] = ["PENDING", "PAID", "APPROVED"];

function CancelAction({ booking }: { booking: Booking }) {
  const cancelBooking = useAdminCancelBooking();
  if (!CANCELLABLE.includes(booking.status)) return null;

  return (
    <ConfirmDialog
      trigger={
        <Button size="sm" variant="ghost" className="text-destructive" disabled={cancelBooking.isPending}>
          Cancel
        </Button>
      }
      title="Cancel this booking?"
      description="The slot becomes free. Paid bookings need a manual refund in the sandbox."
      confirmLabel="Cancel booking"
      onConfirm={() =>
        cancelBooking.mutate(booking.id, {
          onSuccess: () => toast.success("Booking cancelled"),
          onError: (error) => toast.error(error instanceof ApiError ? error.message : "Cancel failed"),
        })
      }
    />
  );
}

function AllBookings() {
  const [status, setStatus] = useState<BookingStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useAdminBookings({
    status: status === "ALL" ? undefined : status,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader title="All bookings" description="Every booking on the site." />
      <StatusTabs
        options={TABS}
        value={status}
        onChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
      />
      {isLoading && <BookingListSkeleton />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && <EmptyState title="No bookings with this status" />}
      {data && data.data.length > 0 && (
        <div className="space-y-3">
          <Stagger className="space-y-3">
            {data.data.map((booking) => (
              <StaggerItem key={booking.id}>
                <BookingCard booking={booking} showPlayer actions={<CancelAction booking={booking} />} />
              </StaggerItem>
            ))}
          </Stagger>
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}

export default function AdminBookingsPage() {
  return (
    <RequireRole roles={["ADMIN"]}>
      <AllBookings />
    </RequireRole>
  );
}
