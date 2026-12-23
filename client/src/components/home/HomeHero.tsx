import Image from "next/image";
import { CheckCircle2Icon, SearchIcon, ZapIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PROMISES = ["Live free slots", "No double booking", "bKash, Nagad or card"];

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-pitch">
      <Image
        src="https://images.unsplash.com/photo-1459865264687-595d652de67e?w=1920&q=70"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />
      {/* Dark green gradient over the photo keeps white text readable on any image. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-pitch via-pitch/85 to-pitch/40" />
      {/* A faint dot grid gives the hero some texture. Pure CSS, no image file. */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle,rgb(255_255_255/0.12)_1px,transparent_1px)] bg-size-[22px_22px]" />

      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-20 text-white sm:py-28">
        <div className="animate-fade-up motion-reduce:animate-none">
          <p className="inline-flex items-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-3 py-1 text-sm font-medium text-lime">
            <ZapIcon className="size-4" /> Football, cricket and badminton in Dhaka
          </p>
        </div>
        <div className="animate-fade-up [animation-delay:100ms] motion-reduce:animate-none">
          <h1 className="max-w-3xl text-4xl font-extrabold sm:text-6xl">
            Book your turf in <span className="text-lime">under a minute</span>
          </h1>
        </div>
        <div className="animate-fade-up [animation-delay:150ms] motion-reduce:animate-none">
          <p className="max-w-xl text-lg text-white/80">
            Find turfs near you, pick a free slot and pay online. No phone calls, no double booking.
          </p>
        </div>
        {/* A plain GET form: submitting goes to /turfs?search=... and works even before JavaScript loads. */}
        <div className="w-full max-w-xl animate-fade-up [animation-delay:200ms] motion-reduce:animate-none">
          <form action="/turfs" className="flex w-full gap-2 rounded-xl bg-white p-2 shadow-2xl shadow-black/30">
            <div className="relative flex-1">
              <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="search"
                aria-label="Search turfs"
                placeholder="Try Mirpur, Dhanmondi or a turf name"
                className="border-0 pl-9 text-foreground shadow-none focus-visible:ring-0"
              />
            </div>
            <Button type="submit" className="bg-lime text-lime-foreground hover:bg-lime/90">
              Search
            </Button>
          </form>
        </div>
        <ul className="flex animate-fade-up flex-wrap gap-x-6 gap-y-2 text-sm text-white/80 [animation-delay:250ms] motion-reduce:animate-none">
          {PROMISES.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CheckCircle2Icon className="size-4 text-lime" /> {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
