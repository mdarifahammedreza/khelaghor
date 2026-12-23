"use client";

import Link from "next/link";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { TurfCard, TurfGridSkeleton } from "@/components/turfs/TurfCard";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "./SectionTitle";
import { useTurfs } from "@/hooks/useTurfs";

const FEATURED_PARAMS = { sort: "newest", limit: "6" };

export function FeaturedTurfs() {
  const { data, isLoading, isError, error, refetch } = useTurfs(FEATURED_PARAMS);

  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-16 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle eyebrow="Just added" title="Newest turfs" description="Fresh turfs added by owners across Dhaka." />
        <Button variant="outline" className="rounded-full" asChild>
          <Link href="/turfs">See all turfs</Link>
        </Button>
      </div>
      {isLoading && <TurfGridSkeleton />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && <EmptyState title="No turfs yet" description="Check back soon." />}
      {data && data.data.length > 0 && (
        <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.data.map((turf, index) => (
            <StaggerItem key={turf.id} index={index % 3}>
              <TurfCard turf={turf} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  );
}
