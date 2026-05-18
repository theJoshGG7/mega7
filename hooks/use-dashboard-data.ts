"use client";

import { useState, useEffect, useCallback } from "react";
import { CACHE_KEYS, CACHE_DURATION } from "@/lib/constants";
import type { EarningsData, FedData, HolidayData, CacheData } from "@/lib/types";

interface DashboardData {
  earnings: EarningsData[];
  allEarnings: EarningsData[];
  fed: FedData | null;
  holiday: {
    nextHoliday: HolidayData | null;
    upcomingHolidays: HolidayData[];
  } | null;
  lastUpdated: string;
  loading: boolean;
  error: string | null;
}

function getFromCache<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return null;
    
    const parsed: CacheData<T> = JSON.parse(cached);
    const now = Date.now();
    
    if (now - parsed.timestamp > CACHE_DURATION) {
      localStorage.removeItem(key);
      return null;
    }
    
    return parsed.data;
  } catch {
    return null;
  }
}

function setCache<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  
  try {
    const cacheData: CacheData<T> = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(key, JSON.stringify(cacheData));
  } catch {
    // Ignore cache errors
  }
}

function clearAllCache(): void {
  if (typeof window === "undefined") return;
  
  try {
    Object.values(CACHE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch {
    // Ignore errors
  }
}

export function useDashboardData() {
  const [data, setData] = useState<DashboardData>({
    earnings: [],
    allEarnings: [],
    fed: null,
    holiday: null,
    lastUpdated: "",
    loading: true,
    error: null,
  });

  const fetchAllData = useCallback(async (useCache = true) => {
    setData(prev => ({ ...prev, loading: true, error: null }));

    try {
      // Try to get from cache first
      if (useCache) {
        const cachedEarnings = getFromCache<{ earnings: EarningsData[]; allEarnings: EarningsData[] }>(CACHE_KEYS.EARNINGS);
        const cachedFed = getFromCache<FedData>(CACHE_KEYS.FED);
        const cachedHoliday = getFromCache<{ nextHoliday: HolidayData | null; upcomingHolidays: HolidayData[] }>(CACHE_KEYS.HOLIDAY);

        if (cachedEarnings && cachedFed && cachedHoliday) {
          setData({
            earnings: cachedEarnings.earnings,
            allEarnings: cachedEarnings.allEarnings,
            fed: cachedFed,
            holiday: cachedHoliday,
            lastUpdated: new Date().toISOString(),
            loading: false,
            error: null,
          });
          return;
        }
      }

      // Fetch all data in parallel
      const [earningsRes, fedRes, holidayRes] = await Promise.all([
        fetch("/api/earnings"),
        fetch("/api/fed"),
        fetch("/api/holidays"),
      ]);

      const earningsData = await earningsRes.json();
      const fedData = await fedRes.json();
      const holidayData = await holidayRes.json();

      // Cache the data
      setCache(CACHE_KEYS.EARNINGS, { earnings: earningsData.earnings, allEarnings: earningsData.allEarnings });
      setCache(CACHE_KEYS.FED, fedData);
      setCache(CACHE_KEYS.HOLIDAY, { nextHoliday: holidayData.nextHoliday, upcomingHolidays: holidayData.upcomingHolidays });

      setData({
        earnings: earningsData.earnings || [],
        allEarnings: earningsData.allEarnings || [],
        fed: fedData,
        holiday: {
          nextHoliday: holidayData.nextHoliday,
          upcomingHolidays: holidayData.upcomingHolidays,
        },
        lastUpdated: new Date().toISOString(),
        loading: false,
        error: null,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: "Failed to fetch data. Please try again.",
      }));
    }
  }, []);

  const refresh = useCallback(() => {
    clearAllCache();
    fetchAllData(false);
  }, [fetchAllData]);

  useEffect(() => {
    fetchAllData(true);
  }, [fetchAllData]);

  return { ...data, refresh };
}
