import { NextResponse } from "next/server";
import { FOMC_DATES } from "@/lib/constants";
import type { FedData } from "@/lib/types";

const FRED_API_KEY = "213b0b8edcd61fc7c617b127029daf5d";

interface FredObservation {
  realtime_start: string;
  realtime_end: string;
  date: string;
  value: string;
}

interface FredResponse {
  observations: FredObservation[];
}

function getMeetingStatus(decisionDate: string): "upcoming" | "today" | "completed" {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const meetingDate = new Date(decisionDate);
  meetingDate.setHours(0, 0, 0, 0);
  
  if (meetingDate.getTime() === today.getTime()) return "today";
  if (meetingDate < today) return "completed";
  return "upcoming";
}

async function fetchFredRate(seriesId: string): Promise<number | null> {
  try {
    const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${seriesId}&api_key=${FRED_API_KEY}&file_type=json&sort_order=desc&limit=1`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(url, { 
      signal: controller.signal,
      next: { revalidate: 43200 } // 12 hours
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      console.error(`Failed to fetch FRED rate for ${seriesId}: ${response.status}`);
      return null;
    }
    
    const data: FredResponse = await response.json();
    
    if (data.observations && data.observations.length > 0) {
      const value = parseFloat(data.observations[0].value);
      return isNaN(value) ? null : value;
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching FRED rate for ${seriesId}:`, error);
    return null;
  }
}

export async function GET() {
  try {
    // Fetch upper and lower target rates in parallel
    const [upperTarget, lowerTarget] = await Promise.all([
      fetchFredRate("DFEDTARU"),
      fetchFredRate("DFEDTARL"),
    ]);
    
    // Get upcoming FOMC meetings
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const meetingsWithStatus = FOMC_DATES.map(meeting => ({
      ...meeting,
      status: getMeetingStatus(meeting.decision),
    }));
    
    // Find the next upcoming meeting
    const upcomingMeetings = meetingsWithStatus.filter(
      m => m.status === "upcoming" || m.status === "today"
    );
    
    const nextMeeting = upcomingMeetings[0] || meetingsWithStatus[meetingsWithStatus.length - 1];
    
    // Get the next 4 upcoming meetings for display
    const displayMeetings = meetingsWithStatus
      .filter(m => new Date(m.decision) >= today)
      .slice(0, 4);
    
    const fedData: FedData = {
      upperTarget: upperTarget ?? 5.50,
      lowerTarget: lowerTarget ?? 5.25,
      lastUpdated: new Date().toISOString(),
      nextMeeting: nextMeeting || {
        start: "",
        end: "",
        decision: "",
        status: "upcoming" as const,
      },
      upcomingMeetings: displayMeetings.length > 0 ? displayMeetings : [nextMeeting].filter(Boolean),
    };
    
    return NextResponse.json(fedData);
  } catch (error) {
    console.error("Error in Fed API:", error);
    
    // Return fallback data
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const fallbackMeetings = FOMC_DATES
      .filter(m => new Date(m.decision) >= today)
      .slice(0, 4)
      .map(m => ({ ...m, status: getMeetingStatus(m.decision) }));
    
    return NextResponse.json({
      upperTarget: 5.50,
      lowerTarget: 5.25,
      lastUpdated: new Date().toISOString(),
      nextMeeting: fallbackMeetings[0] || { start: "", end: "", decision: "", status: "upcoming" },
      upcomingMeetings: fallbackMeetings,
      error: "Using fallback data",
    });
  }
}
