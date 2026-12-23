import { Card, CardContent } from "@/components/ui/card";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { formatPrice } from "@/lib/format";
import type { Stats } from "@/types";

export function StatCards({ cards }: { cards: Stats["cards"] }) {
  return (
    <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <StaggerItem key={card.label}>
          <Card className="h-full">
            <CardContent className="space-y-1">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-2xl font-bold sm:text-3xl">
                {card.format === "currency"
                  ? formatPrice(card.value)
                  : card.value.toLocaleString("en-BD")}
              </p>
            </CardContent>
          </Card>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
