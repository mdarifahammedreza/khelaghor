// Three soft, blurred colour circles behind a section. Frosted glass cards (backdrop-blur)
// only look like glass when there is colour behind them to blur, and this is that colour.
// The parent needs `relative isolate overflow-hidden`.
export function GlowBlobs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -top-20 -left-20 size-72 rounded-full bg-primary/25 blur-3xl" />
      <div className="absolute top-1/3 right-0 size-64 rounded-full bg-lime/40 blur-3xl" />
      <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-sky-400/20 blur-3xl" />
    </div>
  );
}
