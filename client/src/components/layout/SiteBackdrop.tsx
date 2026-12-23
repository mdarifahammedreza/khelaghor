import { WebPattern } from "@/components/common/WebPattern";

// The background behind every page: a faint red web in the top-right corner and two soft glows
// (red top-left, electric blue bottom-right). It is `fixed`, so it stays put while the page
// scrolls over it, and `-z-50`, so it is always behind the content. Stronger in dark mode.
export function SiteBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-50 overflow-hidden">
      <WebPattern color="oklch(0.6 0.22 25)" className="opacity-30 dark:opacity-60" />
      <div className="absolute -top-32 -left-32 size-[28rem] rounded-full bg-pop/15 blur-3xl dark:bg-pop/20" />
      <div className="absolute -right-32 -bottom-32 size-[28rem] rounded-full bg-volt/20 blur-3xl dark:bg-volt/25" />
    </div>
  );
}
