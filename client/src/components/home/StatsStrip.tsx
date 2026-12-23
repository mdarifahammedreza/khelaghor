"use client";

import { useAreas, useTurfs } from "@/hooks/useTurfs";

// Real numbers from the API, not made-up marketing numbers.
export function StatsStrip() {
  const turfs = useTurfs({ limit: "1" });
  const areas = useAreas();

  const stats = [
    { label: "Turfs listed", value: turfs.data?.meta.total ?? "-" },
    { label: "Areas in Dhaka", value: areas.data?.data.length ?? "-" },
    { label: "Sports", value: 3 },
    { label: "Online booking", value: "24/7" },
  ];

  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 text-center md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="text-3xl font-bold">{stat.value}</p>
            <p className="text-sm text-primary-foreground/80">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
