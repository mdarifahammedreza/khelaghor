import Link from "next/link";

import { ApiStatus } from "@/components/common/ApiStatus";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-24 text-center">
      <ApiStatus />
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Book your turf in Dhaka</h1>
      <p className="max-w-xl text-muted-foreground">
        Find football, cricket and badminton turfs near you, pick a free slot and pay online.
      </p>
      <Button size="lg" asChild>
        <Link href="/turfs">Browse turfs</Link>
      </Button>
    </section>
  );
}
