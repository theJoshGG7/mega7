import { NextResponse } from "next/server";

const FINNHUB_API_KEY = "d85m4a9r01qitd92mjj0d85m4a9r01qitd92mjjg";

interface HolidayData {
  name: string;
  date: string;
  exchange: string;
  status: "closed" | "early_close";
}

interface FinnhubHoliday {
  eventName: string;
  atDate: string;
  tradingHour: string;
}

interface FinnhubResponse {
  data: FinnhubHoliday[];
}

// Fallback US market holidays for 2024-2026
const FALLBACK_HOLIDAYS: HolidayData[] = [
  { name: "New Year's Day", date: "2024-01-01", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Martin Luther King Jr. Day", date: "2024-01-15", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Presidents Day", date: "2024-02-19", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Good Friday", date: "2024-03-29", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Memorial Day", date: "2024-05-27", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Juneteenth", date: "2024-06-19", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Independence Day", date: "2024-07-04", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Independence Day (Early Close)", date: "2024-07-03", exchange: "NYSE/NASDAQ", status: "early_close" },
  { name: "Labor Day", date: "2024-09-02", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Thanksgiving Day", date: "2024-11-28", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Thanksgiving (Early Close)", date: "2024-11-29", exchange: "NYSE/NASDAQ", status: "early_close" },
  { name: "Christmas Day", date: "2024-12-25", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Christmas Eve (Early Close)", date: "2024-12-24", exchange: "NYSE/NASDAQ", status: "early_close" },
  // 2025
  { name: "New Year's Day", date: "2025-01-01", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Martin Luther King Jr. Day", date: "2025-01-20", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Presidents Day", date: "2025-02-17", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Good Friday", date: "2025-04-18", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Memorial Day", date: "2025-05-26", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Juneteenth", date: "2025-06-19", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Independence Day", date: "2025-07-04", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Independence Day (Early Close)", date: "2025-07-03", exchange: "NYSE/NASDAQ", status: "early_close" },
  { name: "Labor Day", date: "2025-09-01", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Thanksgiving Day", date: "2025-11-27", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Thanksgiving (Early Close)", date: "2025-11-28", exchange: "NYSE/NASDAQ", status: "early_close" },
  { name: "Christmas Day", date: "2025-12-25", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Christmas Eve (Early Close)", date: "2025-12-24", exchange: "NYSE/NASDAQ", status: "early_close" },
  // 2026
  { name: "New Year's Day", date: "2026-01-01", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Martin Luther King Jr. Day", date: "2026-01-19", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Presidents Day", date: "2026-02-16", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Good Friday", date: "2026-04-03", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Memorial Day", date: "2026-05-25", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Juneteenth", date: "2026-06-19", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Independence Day (Observed)", date: "2026-07-03", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Independence Day (Early Close)", date: "2026-07-02", exchange: "NYSE/NASDAQ", status: "early_close" },
  { name: "Labor Day", date: "2026-09-07", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Thanksgiving Day", date: "2026-11-26", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Thanksgiving (Early Close)", date: "2026-11-27", exchange: "NYSE/NASDAQ", status: "early_close" },
  { name: "Christmas Day", date: "2026-12-25", exchange: "NYSE/NASDAQ", status: "closed" },
  { name: "Christmas Eve (Early Close)", date: "2026-12-24", exchange: "NYSE/NASDAQ", status: "early_close" },
];

export async function GET() {
  try {
    const url = `https://finnhub.io/api/v1/stock/market-holiday?exchange=US&token=${FINNHUB_API_KEY}`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(url, { 
      signal: controller.signal,
      next: { revalidate: 43200 }
    });
    
    clearTimeout(timeoutId);
    
    let holidays: HolidayData[] = [];
    
    if (response.ok) {
      const data: FinnhubResponse = await response.json();
      
      if (data.data && Array.isArray(data.data)) {
        holidays = data.data.map(h => ({
          name: h.eventName,
          date: h.atDate,
          exchange: "NYSE/NASDAQ",
          // Empty tradingHour means market closed, hours like "09:30-13:00" means early close
          status: h.tradingHour === "" ? "closed" as const : "early_close" as const,
        }));
      }
    }
    
    if (holidays.length === 0) {
      holidays = FALLBACK_HOLIDAYS;
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const upcomingHolidays = holidays
      .filter(h => new Date(h.date) >= today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const nextHoliday = upcomingHolidays[0] || null;
    
    return NextResponse.json({
      nextHoliday,
      upcomingHolidays: upcomingHolidays.slice(0, 6),
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error in Holiday API:", error);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const upcomingHolidays = FALLBACK_HOLIDAYS
      .filter(h => new Date(h.date) >= today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    return NextResponse.json({
      nextHoliday: upcomingHolidays[0] || null,
      upcomingHolidays: upcomingHolidays.slice(0, 6),
      lastUpdated: new Date().toISOString(),
      error: "Using fallback data",
    });
  }
}
