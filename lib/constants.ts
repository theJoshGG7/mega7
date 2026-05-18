// Mega 7 companies
export const MEGA7_COMPANIES = [
  { ticker: "AAPL", name: "Apple Inc." },
  { ticker: "MSFT", name: "Microsoft Corporation" },
  { ticker: "GOOGL", name: "Alphabet Inc." },
  { ticker: "AMZN", name: "Amazon.com Inc." },
  { ticker: "NVDA", name: "NVIDIA Corporation" },
  { ticker: "META", name: "Meta Platforms Inc." },
  { ticker: "TSLA", name: "Tesla Inc." },
] as const;

// Official FOMC meeting dates for 2024-2026
export const FOMC_DATES = [
  // 2024
  { start: "2024-01-30", end: "2024-01-31", decision: "2024-01-31" },
  { start: "2024-03-19", end: "2024-03-20", decision: "2024-03-20" },
  { start: "2024-04-30", end: "2024-05-01", decision: "2024-05-01" },
  { start: "2024-06-11", end: "2024-06-12", decision: "2024-06-12" },
  { start: "2024-07-30", end: "2024-07-31", decision: "2024-07-31" },
  { start: "2024-09-17", end: "2024-09-18", decision: "2024-09-18" },
  { start: "2024-11-06", end: "2024-11-07", decision: "2024-11-07" },
  { start: "2024-12-17", end: "2024-12-18", decision: "2024-12-18" },
  // 2025
  { start: "2025-01-28", end: "2025-01-29", decision: "2025-01-29" },
  { start: "2025-03-18", end: "2025-03-19", decision: "2025-03-19" },
  { start: "2025-05-06", end: "2025-05-07", decision: "2025-05-07" },
  { start: "2025-06-17", end: "2025-06-18", decision: "2025-06-18" },
  { start: "2025-07-29", end: "2025-07-30", decision: "2025-07-30" },
  { start: "2025-09-16", end: "2025-09-17", decision: "2025-09-17" },
  { start: "2025-11-05", end: "2025-11-06", decision: "2025-11-06" },
  { start: "2025-12-16", end: "2025-12-17", decision: "2025-12-17" },
  // 2026
  { start: "2026-01-27", end: "2026-01-28", decision: "2026-01-28" },
  { start: "2026-03-17", end: "2026-03-18", decision: "2026-03-18" },
  { start: "2026-04-28", end: "2026-04-29", decision: "2026-04-29" },
  { start: "2026-06-16", end: "2026-06-17", decision: "2026-06-17" },
  { start: "2026-07-28", end: "2026-07-29", decision: "2026-07-29" },
  { start: "2026-09-15", end: "2026-09-16", decision: "2026-09-16" },
  { start: "2026-11-04", end: "2026-11-05", decision: "2026-11-05" },
  { start: "2026-12-15", end: "2026-12-16", decision: "2026-12-16" },
] as const;

// Cache keys
export const CACHE_KEYS = {
  EARNINGS: "mega7_earnings_cache",
  FED: "mega7_fed_cache",
  HOLIDAY: "mega7_holidays_cache",
} as const;

// Cache duration in milliseconds (12 hours)
export const CACHE_DURATION = 12 * 60 * 60 * 1000;
