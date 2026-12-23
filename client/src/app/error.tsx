"use client";

import { Button } from "@/components/ui/button";

// Shown when a page crashes while rendering. reset() tries to render the page again.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground">Please try again. If it keeps happening, reload the page.</p>
      <Button onClick={reset}>Try again</Button>
    </section>
  );
}
