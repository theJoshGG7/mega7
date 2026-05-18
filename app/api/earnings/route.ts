import { NextResponse } from "next/server";
import { MEGA7_COMPANIES } from "@/lib/constants";
import type { EarningsData } from "@/lib/types";

const ALPHA_VANTAGE_API_KEY = "DJCP0K0Q8HQN6KYK";

interface AlphaVantageEarning {
  symbol: string;
  name: string;
  reportDate: string;
  fiscalDateEnding: string;
  estimate: string;
  currency: string;
  timeOfTheDay: string;
}

function pendingRow(ticker: string): EarningsData {
  const company = MEGA7_COMPANIES.find((c) => c.ticker === ticker);

  return {
    ticker,
    companyName: company?.name || ticker,
    earningsDate: "Pending API update",
    releaseTime: "PENDING",
    status: "pending",
  };
}

function parseCSV(csv: string): AlphaVantageEarning[] {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim());

  return lines
    .slice(1)
    .map((line) => {
      const values = line.split(",").map((v) => v.trim());
      const row: Record<string, string> = {};

      headers.forEach((header, index) => {
        row[header] = values[index] || "";
      });

      return {
        symbol: row.symbol || "",
        name: row.name || "",
        reportDate: row.reportDate || "",
        fiscalDateEnding: row.fiscalDateEnding || "",
        estimate: row.estimate || "",
        currency: row.currency || "USD",
        timeOfTheDay: row.time || row.reportTime || row.timeOfTheDay || "",
      };
    })
    .filter((row) => row.symbol || row.reportDate);
}

function getReleaseTime(timeOfTheDay: string): "AMC" | "BMO" | "TNS" {
  const time = (timeOfTheDay || "").toUpperCase().trim();
  if (time === "AMC" || time.includes("AFTER") || time.includes("POST")) return "AMC";
  if (time === "BMO" || time.includes("BEFORE") || time.includes("PRE")) return "BMO";
  return "TNS";
}

function getStatus(dateStr: string): "upcoming" | "today" | "completed" | "pending" {
  if (!isValidDate(dateStr)) return "pending";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const earningsDate = new Date(`${dateStr}T00:00:00`);
  earningsDate.setHours(0, 0, 0, 0);

  if (earningsDate.getTime() === today.getTime()) return "today";
  if (earningsDate < today) return "completed";
  return "upcoming";
}

function isValidDate(dateStr: string): boolean {
  if (!dateStr) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const date = new Date(`${dateStr}T00:00:00`);
  return !Number.isNaN(date.getTime());
}

async function fetchEarningsForTicker(ticker: string): Promise<EarningsData | null> {
  try {
    const url = `https://www.alphavantage.co/query?function=EARNINGS_CALENDAR&symbol=${ticker}&horizon=12month&apikey=${ALPHA_VANTAGE_API_KEY}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 43200 },
    });

    clearTimeout(timeoutId);

    if (!response.ok) return null;

    const csvText = await response.text();
    const trimmed = csvText.trim();

    if (
      !trimmed ||
      trimmed.startsWith("{") ||
      trimmed.includes("Information") ||
      trimmed.includes("Note:") ||
      trimmed.includes("Error") ||
      trimmed.includes("premium") ||
      trimmed.includes("Thank you")
    ) {
      return null;
    }

    const earnings = parseCSV(trimmed).filter((row) => row.symbol === ticker || !row.symbol);
    const validEarnings = earnings.filter((earning) => isValidDate(earning.reportDate));

    if (validEarnings.length === 0) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const futureEarnings = validEarnings
      .filter((earning) => new Date(`${earning.reportDate}T00:00:00`) >= today)
      .sort((a, b) => a.reportDate.localeCompare(b.reportDate));

    const sortedAll = [...validEarnings].sort((a, b) => b.reportDate.localeCompare(a.reportDate));
    const selectedEarning = futureEarnings[0] || sortedAll[0];

    if (!selectedEarning) return null;

    const company = MEGA7_COMPANIES.find((c) => c.ticker === ticker);

    return {
      ticker,
      companyName: company?.name || selectedEarning.name || ticker,
      earningsDate: selectedEarning.reportDate,
      releaseTime: getReleaseTime(selectedEarning.timeOfTheDay),
      status: getStatus(selectedEarning.reportDate),
    };
  } catch (error) {
    console.error(`Error fetching earnings for ${ticker}:`, error);
    return null;
  }
}

export async function GET() {
  try {
    const results = await Promise.allSettled(
      MEGA7_COMPANIES.map((company) => fetchEarningsForTicker(company.ticker))
    );

    // This array ALWAYS contains all 7 Mega 7 companies.
    // Missing API data is intentionally replaced with a pending row.
    const allEarnings: EarningsData[] = MEGA7_COMPANIES.map((company, index) => {
      const result = results[index];
      if (result.status === "fulfilled" && result.value) return result.value;
      return pendingRow(company.ticker);
    });

    const upcomingEarnings = allEarnings
      .filter((earning) => earning.status === "upcoming" || earning.status === "today")
      .sort((a, b) => a.earningsDate.localeCompare(b.earningsDate))
      .slice(0, 2);

    return NextResponse.json({
      earnings: upcomingEarnings,
      allEarnings,
      lastUpdated: new Date().toISOString(),
      totalFetched: results.length,
      validCount: allEarnings.filter((earning) => earning.status !== "pending").length,
    });
  } catch (error) {
    console.error("Error in earnings API:", error);

    const allEarnings = MEGA7_COMPANIES.map((company) => pendingRow(company.ticker));

    return NextResponse.json({
      earnings: [],
      allEarnings,
      lastUpdated: new Date().toISOString(),
      error: "Using fallback pending data",
      totalFetched: 0,
      validCount: 0,
    });
  }
}
