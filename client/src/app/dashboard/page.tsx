"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatCards } from "@/components/dashboard/StatCards";
import { StatsCharts } from "@/components/dashboard/StatsCharts";
import { Skeleton } from "@/components/ui/skeleton";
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
      {isLoading && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-72" />
        </div>
      )}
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
