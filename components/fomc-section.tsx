"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { FedData } from "@/lib/types";

interface FomcSectionProps {
  fed: FedData | null;
  loading: boolean;
}

function formatDateRange(start: string, end: string): string {
  if (!start || !end) return "—";
  
  try {
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    const startMonth = startDate.toLocaleDateString("en-US", { month: "short" });
    const startDay = startDate.getDate();
    const endDay = endDate.getDate();
    const year = endDate.getFullYear();
    
    return `${startMonth} ${startDay}-${endDay}, ${year}`;
  } catch {
    return "—";
  }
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

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "today":
      return (
        <Badge className="bg-warning text-warning-foreground">
          Today
        </Badge>
      );
    case "completed":
      return (
        <Badge variant="secondary">
          Completed
        </Badge>
      );
    default:
      return (
        <Badge className="bg-success text-success-foreground">
          Upcoming
        </Badge>
      );
  }
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border">
      <td className="px-4 py-3">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-28 animate-pulse rounded bg-muted" />
      </td>
      <td className="px-4 py-3">
        <div className="h-5 w-16 animate-pulse rounded bg-muted" />
      </td>
    </tr>
  );
}

export function FomcSection({ fed, loading }: FomcSectionProps) {
  return (
    <Card className="bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">FOMC Rate Decision Calendar</CardTitle>
          {fed && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Current Target Range</p>
              <p className="text-sm font-semibold text-foreground">
                {fed.lowerTarget.toFixed(2)}% - {fed.upperTarget.toFixed(2)}%
              </p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="px-4 py-2 font-medium whitespace-nowrap">Meeting Window</th>
                <th className="px-4 py-2 font-medium whitespace-nowrap">Decision Date</th>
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
              ) : fed?.upcomingMeetings && fed.upcomingMeetings.length > 0 ? (
                fed.upcomingMeetings.map((meeting, index) => (
                  <tr
                    key={index}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">
                      {formatDateRange(meeting.start, meeting.end)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {formatDate(meeting.decision)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={meeting.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                    Pending API update
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <p className="mt-4 text-xs text-muted-foreground">
          * Not an official Fed forecast. Next Rate Cut Watch refers to the next FOMC decision date.
        </p>
      </CardContent>
    </Card>
  );
}
