import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ClockIcon, MapPinIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatHour, formatPrice, SPORT_LABELS } from "@/lib/format";
import type { Turf } from "@/types";

export function TurfCard({ turf }: { turf: Turf }) {
  return (
    <Card className="group overflow-hidden pt-0 transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/25 hover:ring-1 hover:ring-primary/60 motion-reduce:transform-none">
      <div className="relative aspect-video bg-muted">
        {turf.images[0] && (
          <Image
            src={turf.images[0]}
            alt={turf.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        )}
        {/* Dark fade at the bottom so the price on the photo is always readable. */}
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
        <Badge className="absolute top-3 left-3 bg-pop text-pop-foreground">{SPORT_LABELS[turf.sport]}</Badge>
        <p className="absolute bottom-3 left-3 text-white">
          <span className="font-heading text-xl font-extrabold">{formatPrice(turf.pricePerHour)}</span>
          <span className="text-sm text-white/80"> / hour</span>
        </p>
      </div>
      <CardContent className="space-y-2">
        <h3 className="text-lg font-bold">{turf.name}</h3>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPinIcon className="size-4 text-primary" /> {turf.area}
          </span>
          <span className="flex items-center gap-1">
            <ClockIcon className="size-4 text-primary" /> {formatHour(turf.openHour)} - {formatHour(turf.closeHour)}
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" asChild>
          <Link href={`/turfs/${turf.id}`}>
            View slots <ArrowRightIcon className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function TurfGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="space-y-3 rounded-xl border p-0">
          <Skeleton className="aspect-video w-full rounded-b-none" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
