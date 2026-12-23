"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Pagination } from "@/components/common/Pagination";
import { TurfCard, TurfGridSkeleton } from "@/components/turfs/TurfCard";
import { TurfFilters } from "@/components/turfs/TurfFilters";
import { Button } from "@/components/ui/button";
import { useTurfs } from "@/hooks/useTurfs";

export function TurfListing() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL is the single source of truth for filters, so reload and shared links show the same results.
  const params = Object.fromEntries(searchParams.entries());
  const { data, isLoading, isError, error, refetch, isFetching } = useTurfs(params);

  const setParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      // A new filter can have fewer pages, so go back to page 1.
      if (key !== "page") next.delete("page");
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const clearFilters = () => router.replace(pathname, { scroll: false });

  return (
    <div className="space-y-6">
      <TurfFilters params={params} onChange={setParam} onClear={clearFilters} />

      {data && (
        <p className="text-sm text-muted-foreground">
          {data.meta.total} turf{data.meta.total === 1 ? "" : "s"} found {isFetching && "· updating..."}
        </p>
      )}

      {isLoading && <TurfGridSkeleton />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && (
        <EmptyState
          title="No turfs found"
          description="Try another area, sport or price range."
          action={<Button onClick={clearFilters}>Clear filters</Button>}
        />
      )}
      {data && data.data.length > 0 && (
        <>
          <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.data.map((turf, index) => (
              <StaggerItem key={turf.id} index={index % 3}>
                <TurfCard turf={turf} />
              </StaggerItem>
            ))}
          </Stagger>
          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            onPageChange={(page) => setParam("page", String(page))}
          />
        </>
      )}
    </div>
  );
}
