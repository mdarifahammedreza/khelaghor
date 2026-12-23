"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { GlowBlobs } from "@/components/common/GlowBlobs";
import { FadeIn } from "@/components/motion/FadeIn";
import { StatCards } from "@/components/dashboard/StatCards";
import { StatsCharts } from "@/components/dashboard/StatsCharts";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { StatsSkeleton } from "@/components/common/Skeletons";
import { useStats } from "@/hooks/useStats";
import { useAuth } from "@/providers/AuthProvider";

const SUBTITLES = {
  PLAYER: "Your games, upcoming slots and spending.",
  OWNER: "How your turfs are doing.",
  ADMIN: "Everything happening on KhelaGhor.",
};

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useStats();

  return (
    <div className="space-y-6">
      {user && <WelcomeBanner user={user} subtitle={SUBTITLES[user.role]} />}
      {isLoading && <StatsSkeleton />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && (
        <>
          {/* Colour blobs behind the glass stat cards. overflow-hidden stops the blobs from widening the page on mobile. */}
          <div className="relative isolate overflow-hidden rounded-2xl p-1">
            <GlowBlobs />
            <StatCards cards={data.data.cards} />
          </div>
          <FadeIn>
            <StatsCharts stats={data.data} />
          </FadeIn>
        </>
      )}
    </div>
  );
}
