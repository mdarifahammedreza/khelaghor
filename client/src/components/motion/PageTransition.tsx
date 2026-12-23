// Used by app/template.tsx files. A template is created again on every navigation, so this
// div is new each time and its CSS fade-up animation plays again.
// CSS instead of Motion here: it works on the very first paint, before JavaScript has loaded,
// so a slow phone never shows a blank page while waiting for hydration.
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade-up motion-reduce:animate-none">{children}</div>;
}
