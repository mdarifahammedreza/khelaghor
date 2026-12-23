// Same heading block for every home section: a small coloured label above a big title.
export function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold tracking-wider text-primary uppercase">{eyebrow}</p>
      <h2 className="text-3xl font-extrabold sm:text-4xl">{title}</h2>
      {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
    </div>
  );
}
