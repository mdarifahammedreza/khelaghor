"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MenuIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DashboardSkeleton } from "@/components/common/Skeletons";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { NAV_ITEMS, type NavItem } from "./nav-items";

function SidebarLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        // "/dashboard" is active only on itself; other links also match their sub pages.
        const isActive = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
              isActive && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
            )}
          >
            <item.icon className="size-4" /> {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // proxy.ts only checks that a cookie exists. If the token is expired or the user was deleted,
  // /auth/me returns no user, so send them to login instead of showing an empty dashboard.
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, user, router, pathname]);

  if (isLoading || !user) {
    return <DashboardSkeleton />;
  }

  const items = NAV_ITEMS[user.role];

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
      <aside className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-20 space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-pitch p-3 text-pitch-foreground">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime font-bold text-lime-foreground">
              {user.name[0]}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="text-xs text-pitch-foreground/70">{user.role}</p>
            </div>
          </div>
          <SidebarLinks items={items} />
        </div>
      </aside>

      <div className="min-w-0 flex-1 space-y-6">
        {/* Below lg the sidebar becomes a drawer. */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="lg:hidden">
              <MenuIcon /> Dashboard menu
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64">
            <SheetHeader>
              <SheetTitle>{user.name}</SheetTitle>
            </SheetHeader>
            <div className="px-4">
              <SidebarLinks items={items} />
            </div>
          </SheetContent>
        </Sheet>
        {children}
      </div>
    </div>
  );
}
