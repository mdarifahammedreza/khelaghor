"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BookingStatus } from "@/types";

type Props = {
  options: { value: BookingStatus | "ALL"; label: string }[];
  value: BookingStatus | "ALL";
  onChange: (value: BookingStatus | "ALL") => void;
};

export function StatusTabs({ options, value, onChange }: Props) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as BookingStatus | "ALL")}>
      <div className="overflow-x-auto">
        <TabsList>
          {options.map((option) => (
            <TabsTrigger key={option.value} value={option.value}>
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </Tabs>
  );
}
