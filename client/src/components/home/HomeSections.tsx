import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarCheckIcon,
  ChevronDownIcon,
  CreditCardIcon,
  MapPinIcon,
  QuoteIcon,
  SearchIcon,
  StoreIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { WebPattern } from "@/components/common/WebPattern";
import { GlowBlobs } from "@/components/common/GlowBlobs";import { SectionTitle } from "./SectionTitle";

const photo = (id: string) => `https://images.unsplash.com/${id}?w=800&q=70`;

// Same photos the seed uses for each sport, so the home page matches the turf cards.
const SPORTS = [
  { value: "FOOTBALL", label: "Football", image: photo("photo-1574629810360-7efbbe195018"), text: "5, 6 and 7-a-side turfs" },
  { value: "CRICKET", label: "Cricket", image: photo("photo-1540747913346-19e32dc3e97e"), text: "Box cricket and practice nets" },
  { value: "BADMINTON", label: "Badminton", image: photo("photo-1626224583764-f87db24ac4ea"), text: "Indoor wooden courts" },
];

export function SportsCategories() {
  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-16 sm:py-20">
      <SectionTitle eyebrow="Pick a sport" title="What do you want to play?" />
      <div className="grid gap-4 sm:grid-cols-3">
        {SPORTS.map((sport) => (
          <Link
            key={sport.value}
            href={`/turfs?sport=${sport.value}`}
            className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-2xl p-5 text-white shadow-md ring-primary/70 transition-shadow hover:shadow-xl hover:shadow-primary/30 hover:ring-2"
          >
            <Image
              src={sport.image}
              alt=""
              fill
              sizes="(min-width: 640px) 33vw, 100vw"
              className="-z-10 object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-deep via-deep/40 to-transparent" />
            <div className="flex w-full items-end justify-between gap-3">
              <div>
                <p className="font-heading text-2xl font-extrabold">{sport.label}</p>
                <p className="text-sm text-white/80">{sport.text}</p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pop text-pop-foreground transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                <ArrowRightIcon className="size-5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { icon: SearchIcon, title: "Find a turf", text: "Search by area, sport and price." },
  { icon: CalendarCheckIcon, title: "Pick a slot", text: "See free hours live. Booked slots are locked." },
  { icon: CreditCardIcon, title: "Pay online", text: "Pay with bKash, Nagad or card through SSLCommerz." },
];

export function HowItWorks() {
  return (
    <section className="relative isolate overflow-hidden bg-primary/5">
      <GlowBlobs />
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 sm:py-20">
        <SectionTitle eyebrow="Three steps" title="How it works" />
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <Card key={step.title} className="relative overflow-hidden border-white/70 bg-white/55 shadow-lg shadow-primary/5 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
              <CardContent className="space-y-3">
                {/* Big faded step number in the corner, only for looks. */}
                <span aria-hidden className="absolute -top-2 right-3 font-heading text-7xl font-extrabold text-primary/10">
                  {index + 1}
                </span>
                <div className="flex size-12 items-center justify-center rounded-xl bg-deep text-pop">
                  <step.icon />
                </div>
                <p className="text-lg font-semibold">{step.title}</p>
                <p className="text-sm text-muted-foreground">{step.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

const AREAS = ["Mirpur", "Dhanmondi", "Uttara", "Bashundhara", "Mohammadpur"];

export function PopularAreas() {
  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-16 sm:py-20">
      <SectionTitle eyebrow="Near you" title="Popular areas" />
      <div className="flex flex-wrap gap-3">
        {AREAS.map((area) => (
          <Button key={area} variant="outline" size="lg" className="rounded-full hover:border-primary hover:bg-primary/5 hover:text-primary" asChild>
            <Link href={`/turfs?area=${area}`}>
              <MapPinIcon /> {area}
            </Link>
          </Button>
        ))}
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  { name: "Arif, Mirpur", text: "We used to call three turfs every Friday. Now the whole team books in one minute." },
  { name: "Sumaiya, Uttara", text: "I can see which badminton slots are free before I leave home." },
  { name: "Turf owner, Dhanmondi", text: "No more two teams showing up for the same hour. Payments come in before the match." },
];

export function Testimonials() {
  return (
    <section className="relative isolate overflow-hidden bg-primary/5">
      <GlowBlobs />
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-16 sm:py-20">
        <SectionTitle eyebrow="Feedback" title="What players say" description="Sample feedback for this demo project." />
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <Card key={item.name} className="border-white/70 bg-white/55 shadow-lg shadow-primary/5 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
              <CardContent className="space-y-4">
                <QuoteIcon className="size-8 text-primary/30" />
                <p className="leading-relaxed">{item.text}</p>
                <div className="flex items-center gap-3">
                  {/* First letter as a simple avatar, no stock photos of fake people. */}
                  <span className="flex size-9 items-center justify-center rounded-full bg-deep text-sm font-bold text-pop">
                    {item.name[0]}
                  </span>
                  <p className="text-sm font-medium text-muted-foreground">{item.name}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  { q: "How long is one booking?", a: "One booking is one 1-hour slot. Book two slots if you want two hours." },
  {
    q: "What happens if I don't finish payment?",
    a: "Your slot is held for 15 minutes. After that it is released so someone else can book it.",
  },
  { q: "Can two teams book the same slot?", a: "No. The database allows only one active booking per turf, date and hour." },
  { q: "How do I cancel?", a: "You can cancel an unpaid booking from your dashboard. For paid bookings, contact the turf owner." },
];

export function Faq() {
  return (
    <section className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:py-20">
      <SectionTitle eyebrow="Questions" title="Frequently asked questions" />
      <div className="space-y-3">
        {FAQS.map((item) => (
          // <details> opens and closes without JavaScript; group-open rotates the arrow.
          <details key={item.q} className="group rounded-xl border bg-card p-4 open:border-primary/40 open:bg-primary/5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium marker:hidden">
              {item.q}
              <ChevronDownIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function OwnerCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:pb-20">
      <div className="relative isolate flex flex-col items-start gap-6 overflow-hidden rounded-3xl bg-linear-to-br from-primary to-deep p-8 text-white sm:p-12 md:flex-row md:items-center md:justify-between">
        <WebPattern />
        <div className="absolute -right-16 -bottom-16 -z-10 size-64 rounded-full bg-pop/20 blur-3xl" />
        <div className="flex items-start gap-4">
          <span className="hidden size-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-pop sm:flex">
            <StoreIcon className="size-7" />
          </span>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Own a turf?</h2>
            <p className="max-w-lg text-white/80">List it on KhelaGhor, get paid online and manage every booking from one dashboard.</p>
          </div>
        </div>
        <Button size="lg" className="bg-pop text-pop-foreground hover:bg-pop/90" asChild>
          <Link href="/register">
            List your turf <ArrowRightIcon />
          </Link>
        </Button>
      </div>
    </section>
  );
}
