"use client";

import { TrendingUp, Calendar, Building2, Percent } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { EarningsData, FedData, HolidayData } from "@/lib/types";

interface SummaryCardsProps {
  earnings: EarningsData[];
  fed: FedData | null;
  nextHoliday: HolidayData | null;
  loading: boolean;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

function SkeletonCard() {
  return (
    <Card className="bg-card">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-6 w-32 animate-pulse rounded bg-muted" />
            <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-10 w-10 animate-pulse rounded-lg bg-muted" />
        </div>
      </CardContent>
    </Card>
  );
}

export function SummaryCards({ earnings, fed, nextHoliday, loading }: SummaryCardsProps) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const nextEarnings = earnings[0];
  const fedTargetRange = fed ? `${fed.lowerTarget.toFixed(2)}% - ${fed.upperTarget.toFixed(2)}%` : "—";
  const nextFomcDate = fed?.nextMeeting?.decision ? formatDate(fed.nextMeeting.decision) : "—";

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Upcoming Earnings Card */}
      <Card className="bg-card">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Upcoming Earnings
              </p>
              <p className="mt-1 text-xl font-bold text-foreground">
                {nextEarnings ? nextEarnings.ticker : "Pending"}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {nextEarnings ? formatDate(nextEarnings.earningsDate) : "API update"}
              </p>
            </div>
            <div className="rounded-lg bg-primary/10 p-2.5">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Market Holiday Card */}
      <Card className="bg-card">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Upcoming Holiday
              </p>
              <p className="mt-1 text-xl font-bold text-foreground">
                {nextHoliday ? nextHoliday.name.split(" ").slice(0, 2).join(" ") : "None"}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {nextHoliday ? formatDate(nextHoliday.date) : "—"}
              </p>
            </div>
            <div className="rounded-lg bg-warning/10 p-2.5">
              <Calendar className="h-5 w-5 text-warning" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FOMC Decision Card */}
      <Card className="bg-card">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Next FOMC Decision
              </p>
              <p className="mt-1 text-xl font-bold text-foreground">
                {nextFomcDate}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Rate Cut Watch
              </p>
            </div>
            <div className="rounded-lg bg-destructive/10 p-2.5">
              <Building2 className="h-5 w-5 text-destructive" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fed Target Range Card */}
      <Card className="bg-card">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Fed Target Range
              </p>
              <p className="mt-1 text-xl font-bold text-foreground">
                {fedTargetRange}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Current Rate
              </p>
            </div>
            <div className="rounded-lg bg-success/10 p-2.5">
              <Percent className="h-5 w-5 text-success" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
