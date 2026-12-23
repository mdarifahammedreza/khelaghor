"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { formatHour } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Slot } from "@/types";

type Props = {
  slots: Slot[] | undefined;
  isLoading: boolean;
  selectedHour: number | null;
  onSelect: (hour: number) => void;
};

export function SlotPicker({ slots, isLoading, selectedHour, onSelect }: Props) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }, (_, index) => (
          <Skeleton key={index} className="h-12" />
        ))}
      </div>
    );
  }

  if (!slots || slots.length === 0) {
    return <p className="text-sm text-muted-foreground">No slots for this day.</p>;
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {slots.map((slot) => {
          const isDisabled = slot.isBooked || slot.isPast;
          const isSelected = slot.startHour === selectedHour;
          return (
            <button
              key={slot.startHour}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelect(slot.startHour)}
              aria-pressed={isSelected}
              aria-label={`${slot.label}${slot.isBooked ? " (booked)" : ""}`}
              className={cn(
                "min-h-12 rounded-md border px-2 py-2 text-sm transition-colors",
                "hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                isSelected && "border-primary bg-primary text-primary-foreground",
                slot.isBooked && "cursor-not-allowed bg-muted text-muted-foreground line-through",
                slot.isPast && !slot.isBooked && "cursor-not-allowed opacity-40",
              )}
            >
              {/* Each slot is one hour, so the start time is enough on the button. */}
              {formatHour(slot.startHour)}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="size-3 rounded-sm border" /> Free</span>
        <span className="flex items-center gap-1"><span className="size-3 rounded-sm bg-primary" /> Selected</span>
        <span className="flex items-center gap-1"><span className="size-3 rounded-sm bg-muted" /> Booked</span>
      </div>
    </div>
  );
}
