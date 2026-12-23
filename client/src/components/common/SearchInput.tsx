"use client";

import { useEffect, useState } from "react";
import { SearchIcon } from "lucide-react";

import { Input } from "@/components/ui/input";

// A search box that waits 400 ms after typing stops before reporting the value.
export function SearchInput({ placeholder, onSearch }: { placeholder: string; onSearch: (value: string) => void }) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => onSearch(value.trim()), 400);
    return () => clearTimeout(timer);
  }, [value, onSearch]);

  return (
    <div className="relative w-full sm:max-w-xs">
      <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input aria-label={placeholder} placeholder={placeholder} className="pl-9" value={value} onChange={(event) => setValue(event.target.value)} />
    </div>
  );
}
