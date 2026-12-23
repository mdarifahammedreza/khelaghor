"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { BookingCard } from "@/components/bookings/BookingCard";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { canPay, PayNowButton } from "@/components/bookings/PayNowButton";
import { StatusTabs } from "@/components/bookings/StatusTabs";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequireRole } from "@/components/dashboard/RequireRole";
import { Button } from "@/components/ui/button";
import { BookingListSkeleton } from "@/components/common/Skeletons";
import { useCancelBooking, useDeleteBooking, useMyBookings } from "@/hooks/useBookings";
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

const showError = (error: unknown) => toast.error(error instanceof ApiError ? error.message : "Something went wrong");

function PlayerActions({ booking }: { booking: Booking }) {
  const cancelBooking = useCancelBooking();
  const deleteBooking = useDeleteBooking();

  return (
    <>
      {canPay(booking) && <PayNowButton bookingId={booking.id} />}
      {booking.status === "PENDING" && (
        <ConfirmDialog
          trigger={<Button size="sm" variant="outline" disabled={cancelBooking.isPending}>Cancel</Button>}
          title="Cancel this booking?"
          description="The slot will be free for other players again."
          confirmLabel="Cancel booking"
          onConfirm={() =>
            cancelBooking.mutate(booking.id, { onSuccess: () => toast.success("Booking cancelled"), onError: showError })
          }
        />
      )}
      {(booking.status === "PENDING" || booking.status === "CANCELLED") && (
        <ConfirmDialog
          trigger={<Button size="sm" variant="ghost" className="text-destructive" disabled={deleteBooking.isPending}>Delete</Button>}
          title="Delete this booking?"
          description="It will be removed from your history. This cannot be undone."
          confirmLabel="Delete"
          onConfirm={() =>
            deleteBooking.mutate(booking.id, { onSuccess: () => toast.success("Booking deleted"), onError: showError })
          }
        />
      )}
    </>
  );
}

function MyBookings() {
  const [status, setStatus] = useState<BookingStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useMyBookings({
    status: status === "ALL" ? undefined : status,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader title="My bookings" description="Your booking history with payment status." />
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
      {data && data.data.length === 0 && (
        <EmptyState
          title="No bookings here"
          description="Book your first slot and it will show up here."
          action={
            <Button asChild>
              <Link href="/turfs">Find a turf</Link>
            </Button>
          }
        />
      )}
      {data && data.data.length > 0 && (
        <div className="space-y-3">
          <Stagger className="space-y-3">
            {data.data.map((booking) => (
              <StaggerItem key={booking.id}>
                <BookingCard booking={booking} actions={<PlayerActions booking={booking} />} />
              </StaggerItem>
            ))}
          </Stagger>
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}

export default function PlayerBookingsPage() {
  return (
    <RequireRole roles={["PLAYER"]}>
      <MyBookings />
    </RequireRole>
  );
}
