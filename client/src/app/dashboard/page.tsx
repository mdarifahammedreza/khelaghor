"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatCards } from "@/components/dashboard/StatCards";
import { StatsCharts } from "@/components/dashboard/StatsCharts";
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
      <PageHeader title={`Welcome, ${user?.name ?? ""}`} description={user ? SUBTITLES[user.role] : undefined} />
      {isLoading && <StatsSkeleton />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && (
        <>
          <StatCards cards={data.data.cards} />
          <StatsCharts stats={data.data} />
        </>
      )}
    </div>
  );
}
