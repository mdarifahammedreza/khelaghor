"use client";

import Link from "next/link";
import { CheckCircle2Icon, ClockIcon, XCircleIcon } from "lucide-react";

import { canPay, PayNowButton } from "@/components/bookings/PayNowButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBooking } from "@/hooks/useBookings";
import { formatDate, formatPrice, slotLabel } from "@/lib/format";
import type { Booking } from "@/types";

type Kind = "success" | "fail" | "cancel";

const PAID_STATUSES: Booking["status"][] = ["PAID", "APPROVED", "COMPLETED"];
const MAX_CHECKS = 10;

function BookingLine({ booking }: { booking: Booking }) {
  return (
    <p className="text-sm text-muted-foreground">
      {booking.turf.name} · {formatDate(booking.date)}, {slotLabel(booking.startHour)} · {formatPrice(booking.amount)}
    </p>
  );
}

function Message({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="space-y-2">
      {icon}
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
    </div>
  );
}

// The page never trusts the URL to say "paid": it reads the booking from our server,
// which only becomes PAID after the server validated the payment with SSLCommerz.
export function PaymentResult({ kind, bookingId }: { kind: Kind; bookingId: string | null }) {
  const { data, isLoading, isError } = useBooking(bookingId, {
    // Right after the redirect the server may still be confirming, so check again a few times.
    refetchInterval: (query) => {
      const booking = query.state.data?.data;
      const stillWaiting = kind === "success" && booking?.status === "PENDING";
      return stillWaiting && query.state.dataUpdateCount < MAX_CHECKS ? 3000 : false;
    },
  });
  const booking = data?.data;
  const isPaid = booking ? PAID_STATUSES.includes(booking.status) : false;
  const isChecking = kind === "success" && booking?.status === "PENDING";

  let content: React.ReactNode;
  if (!bookingId || isError) {
    content = <Message icon={<XCircleIcon className="mx-auto size-12 text-destructive" />} title="Payment not completed" text="We could not find this payment. Check My bookings for the latest status." />;
  } else if (isLoading || !booking) {
    content = <Skeleton className="h-32 w-full" />;
  } else if (isPaid) {
    content = <Message icon={<CheckCircle2Icon className="mx-auto size-12 text-primary" />} title="Payment successful" text="Your slot is booked. The turf owner will approve it soon." />;
  } else if (isChecking) {
    content = <Message icon={<ClockIcon className="mx-auto size-12 text-muted-foreground" />} title="Confirming your payment" text="This can take a minute. If money was taken, the booking will show as Paid in My bookings." />;
  } else {
    const title = kind === "cancel" ? "Payment cancelled" : "Payment failed";
    content = <Message icon={<XCircleIcon className="mx-auto size-12 text-destructive" />} title={title} text="No money was taken for this attempt. You can try again while your slot is still held." />;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Card>
        <CardContent className="space-y-6 text-center">
          {content}
          {booking && <BookingLine booking={booking} />}
          <div className="flex flex-wrap justify-center gap-3">
            {booking && !isPaid && !isChecking && canPay(booking) && <PayNowButton bookingId={booking.id} label="Try again" />}
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/bookings">My bookings</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
