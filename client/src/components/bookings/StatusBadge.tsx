import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { BookingStatus, PaymentStatus } from "@/types";

// Same colours everywhere: PENDING amber, PAID blue, APPROVED green, COMPLETED gray, CANCELLED red.
// The dark: classes keep the same hue but swap to a dim background and light text.
const BOOKING_COLORS: Record<BookingStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  PAID: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  APPROVED: "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300",
  COMPLETED: "bg-gray-200 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300",
  CANCELLED: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
};

const PAYMENT_COLORS: Record<PaymentStatus, string> = {
  INITIATED: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  VALID: "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300",
  FAILED: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
  CANCELLED: "bg-gray-200 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300",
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
