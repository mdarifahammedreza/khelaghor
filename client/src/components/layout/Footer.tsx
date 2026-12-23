import Link from "next/link";
import { MailIcon, MapPinIcon, VolleyballIcon } from "lucide-react";

import { WebPattern } from "@/components/common/WebPattern";

export function Footer() {
  return (
    <footer className="relative isolate mt-auto overflow-hidden bg-deep text-deep-foreground">
      <WebPattern color="oklch(0.62 0.22 25)" className="opacity-60" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-heading text-lg font-extrabold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-pop text-pop-foreground">
              <VolleyballIcon className="size-5" />
            </span>
            KhelaGhor
          </p>
          <p className="mt-3 text-sm text-deep-foreground/70">
            Book football, cricket and badminton turfs in Dhaka. Pay online, no double booking.
          </p>
        </div>
        <div>
          <p className="font-semibold text-pop">Explore</p>
          <ul className="mt-3 space-y-2 text-sm text-deep-foreground/70">
            <li><Link href="/turfs" className="hover:text-white">All turfs</Link></li>
            <li><Link href="/register" className="hover:text-white">List your turf</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-pop">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-deep-foreground/70">
            <li className="flex items-center gap-2"><MapPinIcon className="size-4" /> Dhaka, Bangladesh</li>
            <li className="flex items-center gap-2"><MailIcon className="size-4" /> support@khelaghor.dev</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-deep-foreground/60">
        © {new Date().getFullYear()} KhelaGhor. All rights reserved.
      </p>
    </footer>
  );
}
