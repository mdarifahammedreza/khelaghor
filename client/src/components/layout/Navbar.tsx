"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, VolleyballIcon } from "lucide-react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { hardNavigate } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { UserMenu } from "./UserMenu";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/turfs", label: "Turfs" },
  { href: "/dashboard", label: "Dashboard" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoading, logout } = useAuth();

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // After the first 10px of scrolling the bar gets a shadow and a red-to-blue line under it.
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setIsScrolled(y > 10));

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md transition-shadow",
        isScrolled && "border-transparent bg-background/70 shadow-lg shadow-primary/10 backdrop-blur-xl",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-linear-to-r from-pop via-primary to-volt opacity-0 transition-opacity",
          isScrolled && "opacity-100",
        )}
      />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-heading text-xl font-extrabold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-deep text-pop">
            <VolleyballIcon className="size-5" />
          </span>
          <span>
            Khela<span className="text-primary">Ghor</span>
          </span>
        </Link>

        <nav className="isolate hidden items-center gap-1 rounded-full border bg-muted/60 p-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                isActive(link.href) && "text-primary-foreground hover:text-primary-foreground",
              )}
            >
              {/* One shared layoutId: when the active link changes, motion slides this pill
                  from the old link to the new one instead of just swapping it. */}
              {isActive(link.href) && (
                <motion.span
                  layoutId="nav-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-primary shadow-md shadow-primary/40"
                />
              )}
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {/* While /auth/me loads we show nothing, so Login doesn't flash for a logged-in user. */}
          {!isLoading && user && <UserMenu user={user} />}
          {!isLoading && !user && (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu: a drawer from the right below the md breakpoint. */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <MenuIcon />
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>KhelaGhor</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="rounded-md px-3 py-2 hover:bg-muted">
                  {link.label}
                </Link>
              ))}
              {user ? (
                <button type="button" onClick={async () => { await logout(); hardNavigate("/"); }} className="rounded-md px-3 py-2 text-left hover:bg-muted">
                  Logout ({user.name})
                </button>
              ) : (
                <>
                  <Link href="/login" className="rounded-md px-3 py-2 hover:bg-muted">
                    Login
                  </Link>
                  <Link href="/register" className="rounded-md px-3 py-2 hover:bg-muted">
                    Register
                  </Link>
                </>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
