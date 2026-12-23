"use client";

import { useState } from "react";

import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequireRole } from "@/components/dashboard/RequireRole";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeleton } from "@/components/common/Skeletons";
import { useAdminPayments } from "@/hooks/useAdmin";
import { formatDate, formatPrice, slotLabel } from "@/lib/format";
import type { PaymentStatus } from "@/types";

const STATUSES: { value: PaymentStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All payments" },
  { value: "VALID", label: "Paid" },
  { value: "INITIATED", label: "Started" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function Payments() {
  const [status, setStatus] = useState<PaymentStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useAdminPayments({
    status: status === "ALL" ? undefined : status,
    page,
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="All SSLCommerz payments, newest first." />
      <Select
        value={status}
        onValueChange={(value) => {
          setStatus(value as PaymentStatus | "ALL");
          setPage(1);
        }}
      >
        <SelectTrigger className="w-full sm:w-48" aria-label="Filter by payment status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isLoading && <TableSkeleton columns={4} />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && <EmptyState title="No payments found" />}
      {data && data.data.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction</TableHead>
                  <TableHead className="hidden sm:table-cell">Player</TableHead>
                  <TableHead className="hidden lg:table-cell">Booking</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="hidden md:table-cell">Booking status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      <p className="font-mono text-xs">{payment.tranId}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(payment.createdAt)}</p>
                      <p className="text-xs text-muted-foreground sm:hidden">{payment.booking.player.name}</p>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <p>{payment.booking.player.name}</p>
                      <p className="text-xs text-muted-foreground">{payment.booking.player.email}</p>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <p>{payment.booking.turf.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(payment.booking.date)}, {slotLabel(payment.booking.startHour)}
                      </p>
                    </TableCell>
                    <TableCell>{formatPrice(payment.amount)}</TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={payment.status} />
                      {/* Money taken but the booking could not be confirmed: admin should refund or check. */}
                      {payment.reviewNote && (
                        <p className="mt-1 max-w-48 text-xs text-destructive">Needs review: {payment.reviewNote}</p>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <BookingStatusBadge status={payment.booking.status} />
                    </TableCell>
                  </TableRow>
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

export default function AdminPaymentsPage() {
  return (
    <RequireRole roles={["ADMIN"]}>
      <Payments />
    </RequireRole>
  );
}
