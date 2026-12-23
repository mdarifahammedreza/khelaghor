import { BrokenGlass } from "@/components/common/BrokenGlass";
import type { User } from "@/types";

const ROLE_LABELS = { PLAYER: "Player", OWNER: "Turf owner", ADMIN: "Admin" };

// Coloured header at the top of the dashboard overview, so the first screen after login feels welcoming.
export function WelcomeBanner({ user, subtitle }: { user: User; subtitle: string }) {
  return (
    <div className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-pitch to-primary p-6 text-white sm:p-8">
      <BrokenGlass />
      <div className="absolute -top-12 -right-12 -z-10 size-48 rounded-full bg-lime/20 blur-3xl" />
      <span className="inline-block rounded-full bg-lime px-3 py-0.5 text-xs font-semibold text-lime-foreground">
        {ROLE_LABELS[user.role]}
      </span>
      <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Welcome back, {user.name}</h1>
      <p className="mt-1 text-white/80">{subtitle}</p>
    </div>
  );
}
