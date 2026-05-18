"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { HolidayData } from "@/lib/types";

interface HolidaySectionProps {
  nextHoliday: HolidayData | null;
  upcomingHolidays: HolidayData[];
  loading: boolean;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function StatusBadge({ status }: { status: "closed" | "early_close" }) {
  if (status === "early_close") {
    return (
      <Badge className="bg-warning text-warning-foreground">
        Early Close
      </Badge>
    );
  }
  
  return (
    <Badge className="bg-destructive text-destructive-foreground">
      Market Closed
    </Badge>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border">
      <td className="px-4 py-3">
        <div className="h-4 w-28 sm:w-40 animate-pulse rounded bg-muted" />
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-20 sm:w-28 animate-pulse rounded bg-muted" />
      </td>
      <td className="hidden sm:table-cell px-4 py-3">
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      </td>
      <td className="px-4 py-3">
        <div className="h-5 w-16 sm:w-20 animate-pulse rounded bg-muted" />
      </td>
    </tr>
  );
}

export function HolidaySection({ upcomingHolidays, loading }: HolidaySectionProps) {
  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">US Stock Market Holidays</CardTitle>
          <Badge variant="outline" className="text-xs">
            NYSE / NASDAQ
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-sm min-w-[500px] sm:min-w-0">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="px-4 py-2 font-medium">Holiday</th>
                <th className="px-4 py-2 font-medium">Date</th>
                <th className="hidden sm:table-cell px-4 py-2 font-medium">Exchange</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <>
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                </>
              ) : upcomingHolidays && upcomingHolidays.length > 0 ? (
                upcomingHolidays.map((holiday, index) => (
                  <tr
                    key={index}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {holiday.name}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {formatDate(holiday.date)}
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3 text-muted-foreground">
                      {holiday.exchange}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={holiday.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No upcoming holidays
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          * Holiday data sourced from Finnhub. Early close typically at 1:00 PM ET.
        </p>
      </CardContent>
    </Card>
  );
}
