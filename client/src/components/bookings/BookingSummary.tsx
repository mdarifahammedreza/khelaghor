"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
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
export function BookingSummary({ turf, date, startHour }: Props) {
  const { user } = useAuth();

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
      <Button className="w-full" disabled={startHour === null}>
        Book &amp; pay
      </Button>
    </div>
  );
}
