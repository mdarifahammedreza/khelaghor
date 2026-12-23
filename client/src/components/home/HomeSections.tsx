import Link from "next/link";
import { CalendarCheckIcon, CreditCardIcon, MapPinIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const SPORTS = [
  { value: "FOOTBALL", label: "Football", emoji: "⚽", text: "5, 6 and 7-a-side turfs" },
  { value: "CRICKET", label: "Cricket", emoji: "🏏", text: "Box cricket and practice nets" },
  { value: "BADMINTON", label: "Badminton", emoji: "🏸", text: "Indoor wooden courts" },
];

export function SportsCategories() {
  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-16">
      <h2 className="text-3xl font-bold">What do you want to play?</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {SPORTS.map((sport) => (
          <Link key={sport.value} href={`/turfs?sport=${sport.value}`}>
            <Card className="h-full transition-colors hover:border-primary">
              <CardContent className="space-y-2">
                <p className="text-4xl" aria-hidden>
                  {sport.emoji}
                </p>
                <p className="text-lg font-semibold">{sport.label}</p>
                <p className="text-sm text-muted-foreground">{sport.text}</p>
              </CardContent>
            </Card>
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
    <section className="bg-muted/40">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-16">
        <h2 className="text-3xl font-bold">How it works</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div key={step.title} className="space-y-2">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <step.icon />
              </div>
              <p className="font-semibold">
                {index + 1}. {step.title}
              </p>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const AREAS = ["Mirpur", "Dhanmondi", "Uttara", "Bashundhara", "Mohammadpur"];

export function PopularAreas() {
  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-16">
      <h2 className="text-3xl font-bold">Popular areas</h2>
      <div className="flex flex-wrap gap-3">
        {AREAS.map((area) => (
          <Button key={area} variant="outline" asChild>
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
    <section className="bg-muted/40">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-16">
        <div>
          <h2 className="text-3xl font-bold">What players say</h2>
          <p className="text-sm text-muted-foreground">Sample feedback for this demo project.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <Card key={item.name}>
              <CardContent className="space-y-3">
                <p className="leading-relaxed">“{item.text}”</p>
                <p className="text-sm font-medium text-muted-foreground">{item.name}</p>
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
    <section className="mx-auto max-w-3xl space-y-6 px-4 py-16">
      <h2 className="text-3xl font-bold">Frequently asked questions</h2>
      <div className="divide-y rounded-lg border">
        {FAQS.map((item) => (
          <details key={item.q} className="group p-4">
            <summary className="cursor-pointer list-none font-medium marker:hidden">{item.q}</summary>
            <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function OwnerCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <div className="flex flex-col items-start gap-4 rounded-2xl bg-foreground p-8 text-background sm:p-12 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold sm:text-3xl">Own a turf?</h2>
          <p className="text-background/70">List it on KhelaGhor, get paid online and manage every booking from one dashboard.</p>
        </div>
        <Button size="lg" asChild>
          <Link href="/register">List your turf</Link>
        </Button>
      </div>
    </section>
  );
}
