export interface EarningsData {
  ticker: string;
  companyName: string;
  earningsDate: string;
  releaseTime: "AMC" | "BMO" | "TNS" | "PENDING";
  status: "upcoming" | "today" | "completed" | "pending";
}

export interface FedData {
  upperTarget: number;
  lowerTarget: number;
  lastUpdated: string;
  nextMeeting: {
    start: string;
    end: string;
    decision: string;
    status: "upcoming" | "today" | "completed";
  };
  upcomingMeetings: Array<{
    start: string;
    end: string;
    decision: string;
    status: "upcoming" | "today" | "completed";
  }>;
}

export interface HolidayData {
  name: string;
  date: string;
  exchange: string;
  status: "closed" | "early_close";
}

export interface CacheData<T> {
  data: T;
  timestamp: number;
}
