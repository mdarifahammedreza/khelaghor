// Same heading block for every home section: a small comic-book style tag above a big title.
// The tag box is slanted with -skew-x-12; the text inside is skewed back (skew-x-12) so it stays upright.
export function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="space-y-3">
      <p className="inline-block -skew-x-12 bg-primary px-3 py-1 shadow-[3px_3px_0] shadow-deep dark:shadow-black">
        <span className="inline-block skew-x-12 text-xs font-bold tracking-widest text-primary-foreground uppercase">
          {eyebrow}
        </span>
      </p>
      <h2 className="text-3xl font-extrabold sm:text-4xl">{title}</h2>
      {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
    </div>
  );
}
