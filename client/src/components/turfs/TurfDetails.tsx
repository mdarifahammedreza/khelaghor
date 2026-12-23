"use client";

import { useState } from "react";
import { ClockIcon, MapIcon, MapPinIcon } from "lucide-react";

import { ErrorState } from "@/components/common/ErrorState";
import { SlotPicker } from "@/components/bookings/SlotPicker";
import { BookingSummary } from "@/components/bookings/BookingSummary";
import { TurfGallery } from "@/components/turfs/TurfGallery";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSlots, useTurf } from "@/hooks/useTurfs";
import { addDays, formatHour, formatPrice, SPORT_LABELS, todayInDhaka } from "@/lib/format";

export function TurfDetails({ id }: { id: string }) {
  const today = todayInDhaka();
  const [date, setDate] = useState(today);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const turfQuery = useTurf(id);
  const slotsQuery = useSlots(id, date);

  if (turfQuery.isLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-5">
        <Skeleton className="aspect-video lg:col-span-3" />
        <Skeleton className="h-96 lg:col-span-2" />
      </div>
    );
  }
  if (turfQuery.isError || !turfQuery.data) {
    return <ErrorState error={turfQuery.error} onRetry={() => turfQuery.refetch()} />;
  }

  const turf = turfQuery.data.data;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(turf.address)}`;

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        <TurfGallery
          images={turf.images}
          name={turf.name}
          overlay={
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-pop text-pop-foreground">{SPORT_LABELS[turf.sport]}</Badge>
                {!turf.isActive && <Badge variant="destructive">Hidden</Badge>}
              </div>
              <h1 className="text-3xl sm:text-5xl">{turf.name}</h1>
            </div>
          }
        />
        {/* Quick facts as chips, then the description. */}
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5">
            <MapPinIcon className="size-4 text-primary" /> {turf.address}
          </span>
          <span className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5">
            <ClockIcon className="size-4 text-primary" /> {formatHour(turf.openHour)} - {formatHour(turf.closeHour)}
          </span>
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 font-medium text-primary hover:bg-primary/15"
          >
            <MapIcon className="size-4" /> Open in Google Maps
          </a>
        </div>
        <p className="leading-relaxed text-muted-foreground">{turf.description}</p>
      </div>

      {/* Frosted glass booking card with a red-to-blue strip on top; stays in view while you scroll. */}
      <Card className="h-fit overflow-hidden border-white/70 bg-white/60 pt-0 shadow-xl shadow-primary/10 backdrop-blur-md lg:sticky lg:top-20 lg:col-span-2 dark:border-white/10 dark:bg-white/5">
        <div className="h-1.5 bg-linear-to-r from-pop to-volt" />
        <CardHeader>
          <CardTitle className="flex items-baseline gap-1">
            <span className="font-display text-4xl tracking-wide text-primary">{formatPrice(turf.pricePerHour)}</span>
            <span className="text-sm font-normal text-muted-foreground">/ hour</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Pick a date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              min={today}
              max={addDays(today, 30)}
              onChange={(event) => {
                setDate(event.target.value || today);
                setSelectedHour(null);
              }}
            />
          </div>
          <div className="space-y-2">
            <Label>Pick a 1-hour slot</Label>
            {slotsQuery.isError ? (
              <ErrorState error={slotsQuery.error} onRetry={() => slotsQuery.refetch()} />
            ) : (
              <SlotPicker
                slots={slotsQuery.data?.data.slots}
                isLoading={slotsQuery.isLoading}
                selectedHour={selectedHour}
                onSelect={setSelectedHour}
              />
            )}
          </div>
          <BookingSummary turf={turf} date={date} startHour={selectedHour} onSlotTaken={() => setSelectedHour(null)} />
        </CardContent>
      </Card>
    </div>
  );
}
