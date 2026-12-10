import { auth, pool } from "@/app/_lib/auth"
import { getOverviewRange } from "@/app/_lib/overview-date"
import {
  monthBookingsQuery,
  monthCompletedQuery,
  todayBookingsQuery,
} from "@/app/_lib/overview-queries"
import type { Overview, TodayBooking } from "@/app/_types/overview"
import { headers } from "next/headers"

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return Response.json({ error: "Acesso não autorizado." }, { status: 401 })
  }

  try {
    const range = getOverviewRange()
    const monthValues = [range.monthStart, range.monthEnd]
    const [bookings, completed, today] = await Promise.all([
      pool.query<{ count: number }>(monthBookingsQuery, monthValues),
      pool.query<{ count: number; undatedCount: number }>(
        monthCompletedQuery,
        monthValues,
      ),
      pool.query<TodayBooking>(todayBookingsQuery, [
        range.dayStart,
        range.dayEnd,
      ]),
    ])
    const overview: Overview = {
      today: range.today,
      monthBookings: bookings.rows[0].count,
      monthCompleted: completed.rows[0].count,
      undatedCompleted: completed.rows[0].undatedCount,
      todayBookings: today.rows,
    }
    return Response.json(overview, {
      headers: { "Cache-Control": "private, no-store" },
    })
  } catch {
    return Response.json(
      { error: "Não foi possível carregar a visão geral." },
      { status: 500 },
    )
  }
}
