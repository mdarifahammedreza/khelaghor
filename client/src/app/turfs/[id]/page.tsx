import type { Metadata } from "next";

import { TurfDetails } from "@/components/turfs/TurfDetails";

export const metadata: Metadata = { title: "Turf details" };

export default async function TurfDetailsPage({ params }: PageProps<"/turfs/[id]">) {
  // In Next.js 16 route params are a Promise.
  const { id } = await params;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <TurfDetails id={id} />
    </section>
  );
}
