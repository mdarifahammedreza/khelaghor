import {
  BanknoteIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  ChartNoAxesColumnIcon,
  HourglassIcon,
  UsersIcon,
  VolleyballIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { formatPrice } from "@/lib/format";
import type { Stats } from "@/types";

// The server sends the card labels, so the icon is picked from the label. Unknown label -> chart icon.
const ICONS: Record<string, LucideIcon> = {
  "Total bookings": CalendarCheckIcon,
  "Upcoming games": CalendarClockIcon,
  "Total spent": WalletIcon,
  "My turfs": VolleyballIcon,
  "Bookings this month": CalendarCheckIcon,
  "Waiting for approval": HourglassIcon,
  Revenue: BanknoteIcon,
  Users: UsersIcon,
  Turfs: VolleyballIcon,
  Bookings: CalendarCheckIcon,
  "Total revenue": BanknoteIcon,
};

// One colour per card position, so four cards never look the same.
const TONES = [
  "bg-primary/10 text-primary",
  "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  "bg-violet-500/10 text-violet-600 dark:text-violet-400",
];

export function StatCards({ cards }: { cards: Stats["cards"] }) {
  return (
    <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = ICONS[card.label] ?? ChartNoAxesColumnIcon;
        return (
          <StaggerItem key={card.label} index={index}>
            <Card className="h-full border-white/70 bg-white/60 backdrop-blur-md dark:border-white/10 dark:bg-white/5 transition-shadow hover:shadow-md">
              <CardContent className="space-y-3">
                <span className={`flex size-10 items-center justify-center rounded-xl ${TONES[index % TONES.length]}`}>
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-heading text-2xl font-extrabold sm:text-3xl">
                    {card.format === "currency" ? formatPrice(card.value) : card.value.toLocaleString("en-BD")}
                  </p>
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
