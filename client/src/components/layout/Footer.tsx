import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-muted/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-primary">KhelaGhor</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Book football, cricket and badminton turfs in Dhaka. Pay online, no double booking.
          </p>
        </div>
        <div>
          <p className="font-semibold">Explore</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li><Link href="/turfs" className="hover:text-foreground">All turfs</Link></li>
            <li><Link href="/register" className="hover:text-foreground">List your turf</Link></li>
            <li><Link href="/dashboard" className="hover:text-foreground">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Contact</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li>Dhaka, Bangladesh</li>
            <li>support@khelaghor.dev</li>
          </ul>
        </div>
      </div>
      <p className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} KhelaGhor. All rights reserved.
      </p>
    </footer>
  );
}
