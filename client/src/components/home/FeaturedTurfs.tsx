"use client";

import Link from "next/link";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { TurfCard, TurfGridSkeleton } from "@/components/turfs/TurfCard";
import { Button } from "@/components/ui/button";
import { useTurfs } from "@/hooks/useTurfs";

const FEATURED_PARAMS = { sort: "newest", limit: "6" };

export function FeaturedTurfs() {
  const { data, isLoading, isError, error, refetch } = useTurfs(FEATURED_PARAMS);

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Newest turfs</h2>
          <p className="text-muted-foreground">Fresh turfs added by owners across Dhaka.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/turfs">See all turfs</Link>
        </Button>
      </div>
      {isLoading && <TurfGridSkeleton />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && <EmptyState title="No turfs yet" description="Check back soon." />}
      {data && data.data.length > 0 && (
        <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.data.map((turf) => (
            <StaggerItem key={turf.id}>
              <TurfCard turf={turf} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  );
}
