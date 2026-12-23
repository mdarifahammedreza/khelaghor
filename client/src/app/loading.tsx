import { Skeleton } from "@/components/ui/skeleton";
import { TurfGridSkeleton } from "@/components/turfs/TurfCard";

// Shown while a route segment is loading: a page title and a few cards.
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="space-y-2">
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <TurfGridSkeleton count={3} />
    </div>
  );
}
