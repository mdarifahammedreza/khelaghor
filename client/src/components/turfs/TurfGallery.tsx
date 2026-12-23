"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

// `overlay` is drawn on top of the big photo (the turf details page puts the title there).
export function TurfGallery({ images, name, overlay }: { images: string[]; name: string; overlay?: ReactNode }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex];

  return (
    <div className="space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted shadow-xl shadow-primary/10">
        {active && (
          <Image src={active} alt={name} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        )}
        {overlay && (
          <>
            {/* Dark fade from the bottom keeps the white title readable on any photo. */}
            <div className="absolute inset-0 bg-linear-to-t from-deep via-deep/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">{overlay}</div>
          </>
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
                index === activeIndex ? "border-primary shadow-md shadow-primary/40" : "border-transparent opacity-70 hover:opacity-100",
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
