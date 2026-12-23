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
import { useOwnerBookings, useOwnerChangeStatus } from "@/hooks/useBookings";
import { ApiError } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types";

const TABS: { value: BookingStatus | "ALL"; label: string }[] = [
  { value: "PAID", label: "Paid (to approve)" },
  { value: "APPROVED", label: "Approved" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "PENDING", label: "Waiting payment" },
  { value: "ALL", label: "All" },
];

function OwnerActions({ booking }: { booking: Booking }) {
  const changeStatus = useOwnerChangeStatus();

  const run = (status: "APPROVED" | "COMPLETED" | "CANCELLED", message: string) => {
    changeStatus.mutate(
      { id: booking.id, status },
      {
        onSuccess: () => toast.success(message),
        onError: (error) => toast.error(error instanceof ApiError ? error.message : "Update failed"),
      },
    );
  };

  // These buttons only mirror the server rules for a nicer UI. The server's transitions map decides.
  return (
    <>
      {booking.status === "PAID" && (
        <Button size="sm" disabled={changeStatus.isPending} onClick={() => run("APPROVED", "Booking approved")}>
          Approve
        </Button>
      )}
      {booking.status === "APPROVED" && (
        <Button size="sm" variant="outline" disabled={changeStatus.isPending} onClick={() => run("COMPLETED", "Marked as completed")}>
          Complete
        </Button>
      )}
      {(booking.status === "PAID" || booking.status === "APPROVED") && (
        <ConfirmDialog
          trigger={<Button size="sm" variant="ghost" className="text-destructive" disabled={changeStatus.isPending}>Cancel</Button>}
          title="Cancel this booking?"
          description="The player has already paid. Refunds in the sandbox are handled manually."
          confirmLabel="Cancel booking"
          onConfirm={() => run("CANCELLED", "Booking cancelled")}
        />
      )}
    </>
  );
}

function BookingRequests() {
  const [status, setStatus] = useState<BookingStatus | "ALL">("PAID");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useOwnerBookings({
    status: status === "ALL" ? undefined : status,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Booking requests" description="Approve paid bookings and mark played ones as completed." />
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
      {data && data.data.length === 0 && <EmptyState title="Nothing here" description="No bookings with this status yet." />}
      {data && data.data.length > 0 && (
        <div className="space-y-3">
          <Stagger className="space-y-3">
            {data.data.map((booking) => (
              <StaggerItem key={booking.id}>
                <BookingCard booking={booking} showPlayer actions={<OwnerActions booking={booking} />} />
              </StaggerItem>
            ))}
          </Stagger>
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}

export default function OwnerRequestsPage() {
  return (
    <RequireRole roles={["OWNER"]}>
      <BookingRequests />
    </RequireRole>
  );
}
