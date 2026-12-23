"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCreateBooking } from "@/hooks/useBookings";
import { useStartPayment } from "@/hooks/usePayments";
import { ApiError } from "@/lib/api";
import { formatDate, formatPrice, slotLabel } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import type { Turf } from "@/types";

type Props = {
  turf: Turf;
  date: string;
  startHour: number | null;
  onSlotTaken: () => void;
};

// Shows the chosen slot and the Book button. Only logged-in players can book.
// "Book & pay" = create a PENDING booking (holds the slot for 15 min), then open SSLCommerz.
export function BookingSummary({ turf, date, startHour, onSlotTaken }: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const createBooking = useCreateBooking();
  const startPayment = useStartPayment();
  const isBusy = createBooking.isPending || startPayment.isPending || startPayment.isSuccess;

  const bookAndPay = async () => {
    if (startHour === null) return;
    let bookingId: string;
    try {
      const booking = await createBooking.mutateAsync({ turfId: turf.id, date, startHour });
      bookingId = booking.data.id;
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        toast.error("This slot was just booked by someone else. Please pick another one.");
        onSlotTaken();
        return;
      }
      toast.error(error instanceof ApiError ? error.message : "Could not book this slot");
      return;
    }
    try {
      await startPayment.mutateAsync(bookingId);
    } catch {
      // The slot is already held for this player, so they can still pay from their bookings page.
      toast.error("Slot is held for 15 minutes, but the payment page did not open. Pay from My bookings.");
      router.push("/dashboard/bookings");
    }
  };

  if (!user) {
    return (
      <Button className="w-full" asChild>
        <Link href={`/login?redirect=/turfs/${turf.id}`}>Login to book</Link>
      </Button>
    );
  }

  if (user.role !== "PLAYER") {
    return <p className="text-sm text-muted-foreground">Only players can book turfs. You are logged in as {user.role}.</p>;
  }

  return (
    <div className="space-y-3 rounded-md bg-muted/50 p-3">
      {startHour === null ? (
        <p className="text-sm text-muted-foreground">Select a free slot to continue.</p>
      ) : (
        <p className="text-sm">
          {formatDate(date)}, {slotLabel(startHour)} · <span className="font-semibold">{formatPrice(turf.pricePerHour)}</span>
        </p>
      )}
      <Button className="w-full" disabled={startHour === null || isBusy} onClick={bookAndPay}>
        {isBusy ? "Opening payment..." : "Book & pay"}
      </Button>
    </div>
  );
}
