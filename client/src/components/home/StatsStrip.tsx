"use client";

import { ClockIcon, MapPinIcon, TrophyIcon, VolleyballIcon } from "lucide-react";

import { WebPattern } from "@/components/common/WebPattern";
import { CountUp } from "@/components/motion/CountUp";
import { useAreas, useTurfs } from "@/hooks/useTurfs";

// Real numbers from the API, not made-up marketing numbers.
export function StatsStrip() {
  const turfs = useTurfs({ limit: "1" });
  const areas = useAreas();

  const stats = [
    { icon: VolleyballIcon, label: "Turfs listed", value: turfs.data?.meta.total ?? "-" },
    { icon: MapPinIcon, label: "Areas in Dhaka", value: areas.data?.data.length ?? "-" },
    { icon: TrophyIcon, label: "Sports", value: 3 },
    { icon: ClockIcon, label: "Online booking", value: "24/7" },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-deep text-deep-foreground">
      <WebPattern color="oklch(0.62 0.22 25)" className="opacity-80" />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-10 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur-md">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-pop/15 text-pop">
              <stat.icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-2xl font-extrabold text-pop sm:text-3xl">
                <CountUp value={stat.value} />
              </p>
              <p className="text-xs text-deep-foreground/70 sm:text-sm">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
