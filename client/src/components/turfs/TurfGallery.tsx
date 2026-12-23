"use client";

import { useState } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

export function TurfGallery({ images, name }: { images: string[]; name: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex];

  return (
    <div className="space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
        {active && (
          <Image src={active} alt={name} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show photo ${index + 1}`}
              className={cn(
                "relative h-16 w-24 overflow-hidden rounded-md border-2",
                index === activeIndex ? "border-primary" : "border-transparent",
              )}
            >
              <Image src={image} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
