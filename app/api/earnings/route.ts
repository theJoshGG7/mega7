import { NextResponse } from "next/server"

const FINNHUB_KEY = process.env.FINNHUB_KEY || "d85m4a9r01qitd92mjj0d85m4a9r01qitd92mjjg"

const MEGA7 = [
  { symbol: "AAPL", company: "Apple Inc." },
  { symbol: "MSFT", company: "Microsoft Corporation" },
  { symbol: "GOOGL", company: "Alphabet Inc." },
  { symbol: "AMZN", company: "Amazon.com Inc." },
  { symbol: "NVDA", company: "NVIDIA Corporation" },
  { symbol: "META", company: "Meta Platforms Inc." },
  { symbol: "TSLA", company: "Tesla Inc." },
]

export async function GET() {
  try {
    const today = new Date().toISOString().split("T")[0]

    const future = new Date()
    future.setMonth(future.getMonth() + 6)

    const toDate = future.toISOString().split("T")[0]

    const url =
      `https://finnhub.io/api/v1/calendar/earnings` +
      `?from=${today}&to=${toDate}&token=${FINNHUB_KEY}`

    const response = await fetch(url, {
      cache: "no-store",
    })

    const data = await response.json()

    const earningsCalendar = data.earningsCalendar || []

    const finalResults = MEGA7.map((company) => {
      const match = earningsCalendar.find(
        (item: any) => item.symbol === company.symbol
      )

      if (match) {
        return {
          symbol: company.symbol,
          company: company.company,
          earningsDate: match.date || "Pending API update",
          releaseTime: match.hour || "TNS",
          status: "Upcoming",
        }
      }

      return {
        symbol: company.symbol,
        company: company.company,
        earningsDate: "Pending API update",
        releaseTime: "Pending",
        status: "Pending API update",
      }
    })

    return NextResponse.json(finalResults)
  } catch (error) {
    return NextResponse.json(
      MEGA7.map((company) => ({
        symbol: company.symbol,
        company: company.company,
        earningsDate: "Pending API update",
        releaseTime: "Pending",
        status: "Pending API update",
      }))
    )
  }
}
