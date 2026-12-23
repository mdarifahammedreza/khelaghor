import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarIcon, ClockIcon } from "lucide-react";

import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, formatPrice, slotLabel } from "@/lib/format";
import type { Booking } from "@/types";

// One booking as a card. Cards work on every screen size, so no separate mobile table is needed.
export function BookingCard({ booking, showPlayer, actions }: { booking: Booking; showPlayer?: boolean; actions?: ReactNode }) {
  return (
    <Card className="transition-shadow duration-200 hover:shadow-md">
      <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <Link href={`/turfs/${booking.turf.id}`} className="font-semibold hover:underline">
            {booking.turf.name}
          </Link>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <CalendarIcon className="size-4" /> {formatDate(booking.date)}
            </span>
            <span className="flex items-center gap-1">
              <ClockIcon className="size-4" /> {slotLabel(booking.startHour)}
            </span>
            <span>{booking.turf.area}</span>
          </p>
          {showPlayer && (
            <p className="text-sm">
              Player: <span className="font-medium">{booking.player.name}</span>{" "}
              <span className="text-muted-foreground">({booking.player.email})</span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{formatPrice(booking.amount)}</span>
          <BookingStatusBadge status={booking.status} />
          <PaymentStatusBadge status={booking.payments[0]?.status} />
          {actions}
        </div>
      </CardContent>
    </Card>
  );
}
