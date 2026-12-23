import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { Stats } from "@/types";

export function StatCards({ cards }: { cards: Stats["cards"] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="space-y-1">
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="text-2xl font-bold sm:text-3xl">
              {card.format === "currency" ? formatPrice(card.value) : card.value.toLocaleString("en-BD")}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
