import Image from "next/image";
import { SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src="https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&q=70"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-black/60" />
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-24 text-white sm:py-32">
        <div className="animate-fade-up motion-reduce:animate-none">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Book your turf in Dhaka in under a minute
          </h1>
        </div>
        <div className="animate-fade-up [animation-delay:100ms] motion-reduce:animate-none">
          <p className="max-w-xl text-lg text-white/80">
            Find football, cricket and badminton turfs near you, pick a free
            slot and pay online. No phone calls, no double booking.
          </p>
        </div>
        {/* A plain GET form: submitting goes to /turfs?search=... and works even before JavaScript loads. */}
        <div className="w-full max-w-xl animate-fade-up [animation-delay:200ms] motion-reduce:animate-none">
          <form
            action="/turfs"
            className="flex w-full gap-2 rounded-lg bg-white p-2 shadow-lg"
          >
            <div className="relative flex-1">
              <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="search"
                aria-label="Search turfs"
                placeholder="Try Mirpur, Dhanmondi or a turf name"
                className="border-0 pl-9 text-foreground shadow-none focus-visible:ring-0"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>
        </div>
      </div>
    </section>
  );
}
