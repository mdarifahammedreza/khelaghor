import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { Stats } from "@/types";

export function StatCards({ cards }: { cards: Stats["cards"] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="space-y-1">
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="text-3xl font-bold">
              {card.format === "currency" ? formatPrice(card.value) : card.value.toLocaleString("en-BD")}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
