import {
  CalendarCheckIcon,
  CreditCardIcon,
  InboxIcon,
  LandmarkIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";

import type { Role } from "@/types";

export type NavItem = { href: string; label: string; icon: LucideIcon };

// Each role gets its own menu. The server still checks the role on every API call.
export const NAV_ITEMS: Record<Role, NavItem[]> = {
  PLAYER: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboardIcon },
    { href: "/dashboard/bookings", label: "My bookings", icon: CalendarCheckIcon },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
  OWNER: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboardIcon },
    { href: "/dashboard/turfs", label: "My turfs", icon: LandmarkIcon },
    { href: "/dashboard/requests", label: "Booking requests", icon: InboxIcon },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
  ADMIN: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboardIcon },
    { href: "/dashboard/users", label: "Users", icon: UsersIcon },
    { href: "/dashboard/all-turfs", label: "All turfs", icon: LandmarkIcon },
    { href: "/dashboard/all-bookings", label: "All bookings", icon: CalendarCheckIcon },
    { href: "/dashboard/payments", label: "Payments", icon: CreditCardIcon },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ],
};
