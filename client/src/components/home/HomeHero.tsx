import { CheckCircle2Icon, SearchIcon, ZapIcon } from "lucide-react";

import { Lightning } from "@/components/common/Lightning";
import { WebPattern } from "@/components/common/WebPattern";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PROMISES = ["Live free slots", "No double booking", "bKash, Nagad or card"];

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(circle_at_75%_35%,oklch(0.24_0.07_262),oklch(0.1_0.03_262)_70%)]">
      {/* Night scene made only from code: red web lines, a blue electric bolt and two soft glows. */}
      <WebPattern color="oklch(0.62 0.22 25)" animated />
      {/* On narrow phones the bolt sits behind the text, so it is dimmed there. The opacity is on a
          wrapper because the flicker animation sets the bolt's own opacity and would override it. */}
      <div className="absolute inset-0 -z-10 opacity-35 sm:opacity-100">
        <Lightning />
      </div>
      <div className="absolute top-1/2 left-0 -z-10 size-96 -translate-y-1/2 rounded-full bg-pop/15 blur-3xl" />
      <div className="absolute top-1/3 right-10 -z-10 size-80 rounded-full bg-volt/20 blur-3xl" />

      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-20 text-white sm:py-28">
        <div className="animate-fade-up motion-reduce:animate-none">
          <p className="inline-flex items-center gap-2 rounded-full border border-pop/40 bg-pop/10 px-3 py-1 backdrop-blur-md text-sm font-medium text-pop">
            <ZapIcon className="size-4" /> Football, cricket and badminton in Dhaka
          </p>
        </div>
        <div className="animate-fade-up [animation-delay:100ms] motion-reduce:animate-none">
          <h1 className="max-w-3xl text-4xl font-extrabold sm:text-6xl">
            Book your turf in{" "}
            <span className="text-pop [text-shadow:0_0_28px_oklch(0.68_0.21_25/0.6)]">under a minute</span>
          </h1>
        </div>
        <div className="animate-fade-up [animation-delay:150ms] motion-reduce:animate-none">
          <p className="max-w-xl text-lg text-white/80">
            Find turfs near you, pick a free slot and pay online. No phone calls, no double booking.
          </p>
        </div>
        {/* A plain GET form: submitting goes to /turfs?search=... and works even before JavaScript loads. */}
        <div className="w-full max-w-xl animate-fade-up [animation-delay:200ms] motion-reduce:animate-none">
          <form action="/turfs" className="flex w-full gap-2 rounded-xl bg-card p-2 shadow-2xl shadow-black/30">
            <div className="relative flex-1">
              <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="search"
                aria-label="Search turfs"
                placeholder="Try Mirpur, Dhanmondi or a turf name"
                className="border-0 pl-9 text-foreground shadow-none focus-visible:ring-0"
              />
            </div>
            <Button type="submit" className="bg-pop text-pop-foreground hover:bg-pop/90">
              Search
            </Button>
          </form>
        </div>
        <ul className="flex animate-fade-up flex-wrap gap-x-6 gap-y-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white/90 backdrop-blur-md [animation-delay:250ms] motion-reduce:animate-none">
          {PROMISES.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CheckCircle2Icon className="size-4 text-pop" /> {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
