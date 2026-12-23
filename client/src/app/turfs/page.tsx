import { Suspense } from "react";
import type { Metadata } from "next";

import { TurfGridSkeleton } from "@/components/turfs/TurfCard";
import { TurfListing } from "@/components/turfs/TurfListing";

export const metadata: Metadata = { title: "Browse turfs" };

export default function TurfsPage() {
  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-3xl font-bold">Browse turfs</h1>
        <p className="text-muted-foreground">Search, filter and sort turfs across Dhaka.</p>
      </div>
      {/* TurfListing reads the URL with useSearchParams, which needs a Suspense boundary. */}
      <Suspense fallback={<TurfGridSkeleton />}>
        <TurfListing />
      </Suspense>
    </section>
  );
}
