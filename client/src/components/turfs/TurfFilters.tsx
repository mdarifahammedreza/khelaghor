"use client";

import { useEffect, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAreas } from "@/hooks/useTurfs";
import { SPORT_LABELS } from "@/lib/format";

type Props = {
  params: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
};

// Radix Select can't use "" as a value, so "all" means "no filter".
const ALL = "all";

export function TurfFilters({ params, onChange, onClear }: Props) {
  const { data: areas } = useAreas();
  const [search, setSearch] = useState(params.search ?? "");

  // Wait 400 ms after the last key press before searching, so we don't call the API on every letter.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== (params.search ?? "")) onChange("search", search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, params.search, onChange]);

  return (
    <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="relative sm:col-span-2">
        <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Search turfs"
          placeholder="Search by name or area"
          className="pl-9"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <Select value={params.sport ?? ALL} onValueChange={(value) => onChange("sport", value === ALL ? "" : value)}>
        <SelectTrigger className="w-full" aria-label="Sport">
          <SelectValue placeholder="Sport" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All sports</SelectItem>
          {Object.entries(SPORT_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={params.area ?? ALL} onValueChange={(value) => onChange("area", value === ALL ? "" : value)}>
        <SelectTrigger className="w-full" aria-label="Area">
          <SelectValue placeholder="Area" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All areas</SelectItem>
          {areas?.data.map((area) => (
            <SelectItem key={area} value={area}>
              {area}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-2 lg:col-span-2">
        {/* key resets the input when the URL value changes (e.g. after Clear). */}
        <Input
          key={`min-${params.minPrice ?? ""}`}
          aria-label="Min price"
          type="number"
          min={0}
          placeholder="Min ৳"
          defaultValue={params.minPrice ?? ""}
          onBlur={(event) => onChange("minPrice", event.target.value)}
        />
        <Input
          key={`max-${params.maxPrice ?? ""}`}
          aria-label="Max price"
          type="number"
          min={0}
          placeholder="Max ৳"
          defaultValue={params.maxPrice ?? ""}
          onBlur={(event) => onChange("maxPrice", event.target.value)}
        />
      </div>

      <div className="flex gap-2 lg:col-span-2">
        <Select value={params.sort ?? "newest"} onValueChange={(value) => onChange("sort", value)}>
          <SelectTrigger className="w-full" aria-label="Sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price_asc">Price: low to high</SelectItem>
            <SelectItem value="price_desc">Price: high to low</SelectItem>
            <SelectItem value="name">Name A-Z</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          aria-label="Clear filters"
          onClick={() => {
            setSearch("");
            onClear();
          }}
        >
          <XIcon />
        </Button>
      </div>
    </div>
  );
}
