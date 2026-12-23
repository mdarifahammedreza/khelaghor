"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useStartPayment } from "@/hooks/usePayments";
import { ApiError } from "@/lib/api";
import type { Booking } from "@/types";

// A PENDING booking can be paid only while its 15 minute hold lasts.
export const canPay = (booking: Booking) => booking.status === "PENDING" && new Date(booking.holdUntil) > new Date();

export function PayNowButton({ bookingId, label = "Pay now" }: { bookingId: string; label?: string }) {
  const startPayment = useStartPayment();

  return (
    <Button
      size="sm"
      disabled={startPayment.isPending}
      onClick={() =>
        startPayment.mutate(bookingId, {
          onError: (error) => toast.error(error instanceof ApiError ? error.message : "Could not start the payment"),
        })
      }
    >
      {startPayment.isPending ? "Opening payment..." : label}
    </Button>
  );
}
