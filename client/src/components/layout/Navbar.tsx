"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, VolleyballIcon } from "lucide-react";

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

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-heading text-xl font-extrabold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-pitch text-lime">
            <VolleyballIcon className="size-5" />
          </span>
          <span>
            Khela<span className="text-primary">Ghor</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border bg-muted/60 p-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                isActive(link.href) && "bg-background text-foreground shadow-sm",
              )}
            >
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
