import type { ReactNode } from "react";
import { CheckCircle2Icon } from "lucide-react";

import { Lightning } from "@/components/common/Lightning";
import { WebPattern } from "@/components/common/WebPattern";

const PERKS = ["See free slots live", "Pay with bKash, Nagad or card", "No double booking, ever"];

// Shared layout for login and register: the night scene from the home hero on the left,
// the form on the right. On phones the scene shrinks to a short banner above the form.
export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-2 lg:items-center lg:py-12">
      <div className="relative isolate overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_75%_35%,oklch(0.24_0.07_262),oklch(0.1_0.03_262)_70%)] p-6 text-white shadow-2xl shadow-primary/20 sm:p-10 lg:h-full lg:min-h-[32rem]">
        <WebPattern color="oklch(0.62 0.22 25)" animated />
        <div className="absolute inset-0 -z-10 opacity-40 lg:opacity-100">
          <Lightning />
        </div>
        <div className="absolute -bottom-20 -left-20 -z-10 size-72 rounded-full bg-pop/20 blur-3xl" />
        {/* Dark fade at the bottom so the title and perks stay readable over the lightning. */}
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-black/80 via-black/40 to-transparent" />

        <div className="flex h-full flex-col justify-end gap-4">
          <h1 className="text-4xl sm:text-5xl">{title}</h1>
          <ul className="hidden space-y-2 text-white/85 sm:block">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-2">
                <CheckCircle2Icon className="size-5 text-pop" /> {perk}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex justify-center">{children}</div>
    </section>
  );
}
