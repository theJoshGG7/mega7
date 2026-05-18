"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { DashboardHeader } from "@/components/dashboard-header";
import { SummaryCards } from "@/components/summary-cards";
import { FomcSection } from "@/components/fomc-section";
import { EarningsSection } from "@/components/earnings-section";
import { HolidaySection } from "@/components/holiday-section";

export function MarketDashboard() {
  const { 
    earnings, 
    allEarnings, 
    fed, 
    holiday, 
    lastUpdated, 
    loading, 
    error,
    refresh 
  } = useDashboardData();
  
  const [searchQuery, setSearchQuery] = useState("");

  // Filter function for search
  const filterBySearch = <T extends { name?: string; ticker?: string; companyName?: string }>(
    items: T[]
  ): T[] => {
    if (!searchQuery.trim()) return items;
    
    const query = searchQuery.toLowerCase();
    return items.filter(item => {
      const name = item.name?.toLowerCase() || "";
      const ticker = item.ticker?.toLowerCase() || "";
      const companyName = item.companyName?.toLowerCase() || "";
      return name.includes(query) || ticker.includes(query) || companyName.includes(query);
    });
  };

  const filteredEarnings = filterBySearch(earnings);
  const filteredAllEarnings = filterBySearch(allEarnings);
  const filteredHolidays = holiday ? filterBySearch(holiday.upcomingHolidays) : [];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader 
        lastUpdated={lastUpdated} 
        onRefresh={refresh} 
        loading={loading} 
      />
      
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}
        
        {/* Summary Cards */}
        <section className="mb-8">
          <SummaryCards 
            earnings={earnings}
            fed={fed}
            nextHoliday={holiday?.nextHoliday || null}
            loading={loading}
          />
        </section>
        
        {/* Search Input */}
        <section className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search earnings, holidays..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </section>
        
        {/* Main Sections */}
        <div className="space-y-8">
          <FomcSection fed={fed} loading={loading} />
          
          <EarningsSection 
            earnings={filteredEarnings}
            allEarnings={filteredAllEarnings}
            loading={loading}
          />
          
          <HolidaySection
            nextHoliday={holiday?.nextHoliday || null}
            upcomingHolidays={filteredHolidays}
            loading={loading}
          />
        </div>
        
        {/* Footer */}
        <footer className="mt-12 border-t border-border pt-6">
          <div className="flex flex-col items-center justify-between gap-4 text-xs text-muted-foreground sm:flex-row">
            <p>
              Data sources: Alpha Vantage, FRED, Finnhub
            </p>
            <p>
              Cache refresh: Every 12 hours
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
