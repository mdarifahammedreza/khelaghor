import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { BookingStatus, PaymentStatus } from "@/types";

// Same colours everywhere: PENDING amber, PAID blue, APPROVED green, COMPLETED gray, CANCELLED red.
const BOOKING_COLORS: Record<BookingStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-blue-100 text-blue-800",
  APPROVED: "bg-green-100 text-green-800",
  COMPLETED: "bg-gray-200 text-gray-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const PAYMENT_COLORS: Record<PaymentStatus, string> = {
  INITIATED: "bg-amber-100 text-amber-800",
  VALID: "bg-green-100 text-green-800",
  FAILED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-200 text-gray-800",
};

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  INITIATED: "Started",
  VALID: "Paid",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge className={cn("border-transparent", BOOKING_COLORS[status])}>{status}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus | undefined }) {
  if (!status) return <Badge variant="outline">Not paid</Badge>;
  return <Badge className={cn("border-transparent", PAYMENT_COLORS[status])}>{PAYMENT_LABELS[status]}</Badge>;
}
