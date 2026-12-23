"use client";

import { ChartColumnIcon, ChartBarIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type { Stats } from "@/types";

// One brand colour for both charts: each chart has a single series, so no legend is needed.
const BAR_COLOR = "var(--primary)";
const AXIS_TEXT = { fill: "var(--muted-foreground)", fontSize: 12 };
// recharts draws a white tooltip by default; theme colours keep it readable in dark mode too.
const TOOLTIP_STYLE = {
  background: "var(--popover)",
  color: "var(--popover-foreground)",
  border: "1px solid var(--border)",
  borderRadius: 8,
};

const shortDay = (date: string) => formatDate(date).slice(0, 6); // "24 Dec"

// Charts are pictures; this hidden table lets screen readers read the same numbers.
function ScreenReaderTable({ caption, rows }: { caption: string; rows: { label: string; value: number }[] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <th scope="row">{row.label}</th>
            <td>{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SeriesChart({ stats }: { stats: Stats }) {
  const data = stats.series.map((point) => ({ day: shortDay(point.date), value: point.value }));
  const hasData = data.some((point) => point.value > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <ChartColumnIcon className="size-4 text-primary" /> {stats.seriesLabel}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" tick={AXIS_TEXT} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={AXIS_TEXT} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="value" name="Value" fill={BAR_COLOR} radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">No bookings in the last 7 days yet.</p>
        )}
        <ScreenReaderTable caption={stats.seriesLabel} rows={data.map((point) => ({ label: point.day, value: point.value }))} />
      </CardContent>
    </Card>
  );
}

function BreakdownChart({ stats }: { stats: Stats }) {
  const data = stats.breakdown;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <ChartBarIcon className="size-4 text-primary" /> {stats.breakdownLabel}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {/* Horizontal bars: the category names sit on the axis, so colour isn't needed to tell them apart. */}
              <BarChart data={data} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }}>
                <CartesianGrid horizontal={false} stroke="var(--border)" />
                <XAxis type="number" allowDecimals={false} tick={AXIS_TEXT} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={96} tick={AXIS_TEXT} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="value" name="Count" fill={BAR_COLOR} radius={[0, 4, 4, 0]} maxBarSize={24} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">Nothing to show yet.</p>
        )}
        <ScreenReaderTable caption={stats.breakdownLabel} rows={data.map((item) => ({ label: item.name, value: item.value }))} />
      </CardContent>
    </Card>
  );
}

export function StatsCharts({ stats }: { stats: Stats }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <SeriesChart stats={stats} />
      <BreakdownChart stats={stats} />
    </div>
  );
}
