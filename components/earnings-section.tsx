"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { EarningsData } from "@/lib/types";

interface EarningsSectionProps {
  earnings: EarningsData[];
  allEarnings: EarningsData[];
  loading: boolean;
}

function formatDate(dateStr: string): string {
  if (!dateStr || dateStr === "Pending API update") return "Pending API update";

  try {
    const date = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(date.getTime())) return "Pending API update";

    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Pending API update";
  }
}

function getReleaseTimeLabel(time: string): string {
  switch (time) {
    case "AMC":
      return "After Market Close";
    case "BMO":
      return "Before Market Open";
    case "TNS":
      return "Time Not Supplied";
    case "PENDING":
      return "Waiting for API";
    default:
      return time || "Waiting for API";
  }
}

function StatusBadge({ status }: { status: EarningsData["status"] }) {
  switch (status) {
    case "today":
      return <Badge className="bg-warning text-warning-foreground">Today</Badge>;
    case "completed":
      return <Badge variant="secondary">Completed</Badge>;
    case "pending":
      return <Badge variant="outline">Pending API update</Badge>;
    default:
      return <Badge className="bg-success text-success-foreground">Upcoming</Badge>;
  }
}

function TimeBadge({ time }: { time: EarningsData["releaseTime"] }) {
  if (time === "PENDING") {
    return (
      <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
        Pending
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="text-xs font-normal">
      {time}
    </Badge>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border">
      <td className="px-4 py-3"><div className="h-4 w-16 animate-pulse rounded bg-muted" /></td>
      <td className="hidden sm:table-cell px-4 py-3"><div className="h-4 w-32 animate-pulse rounded bg-muted" /></td>
      <td className="px-4 py-3"><div className="h-4 w-28 animate-pulse rounded bg-muted" /></td>
      <td className="px-4 py-3"><div className="h-5 w-16 animate-pulse rounded bg-muted" /></td>
      <td className="px-4 py-3"><div className="h-5 w-20 animate-pulse rounded bg-muted" /></td>
    </tr>
  );
}

export function EarningsSection({ allEarnings, loading }: EarningsSectionProps) {
  // Always display the full Mega 7 list. The API route guarantees all 7 rows.
  const displayEarnings = allEarnings;

  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg font-semibold">Mega 7 Earnings Calendar</CardTitle>
          <p className="text-xs text-muted-foreground">
            Always showing all 7 companies
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="px-4 py-2 font-medium">Ticker</th>
                <th className="hidden sm:table-cell px-4 py-2 font-medium">Company</th>
                <th className="px-4 py-2 font-medium whitespace-nowrap">Earnings Date</th>
                <th className="px-4 py-2 font-medium whitespace-nowrap">Release Time</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <>
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                </>
              ) : displayEarnings.length > 0 ? (
                displayEarnings.map((earning) => (
                  <tr
                    key={earning.ticker}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-bold text-primary">{earning.ticker}</span>
                      <span className="sm:hidden text-xs text-muted-foreground ml-1">
                        ({earning.companyName.split(" ")[0]})
                      </span>
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3 font-medium text-foreground">
                      {earning.companyName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {formatDate(earning.earningsDate)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <TimeBadge time={earning.releaseTime} />
                        <span className="hidden text-xs text-muted-foreground lg:inline">
                          {getReleaseTimeLabel(earning.releaseTime)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={earning.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    Waiting for API update
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          * Earnings data sourced from Alpha Vantage. If Alpha Vantage does not return a ticker, it remains visible as Pending API update. AMC = After Market Close, BMO = Before Market Open, TNS = Time Not Supplied.
        </p>
      </CardContent>
    </Card>
  );
}
