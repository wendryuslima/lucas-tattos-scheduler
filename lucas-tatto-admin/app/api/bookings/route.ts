import { auth, pool } from "@/app/_lib/auth"
import { isBookingStatus } from "@/app/_constants/booking-status"
import { isValidDate, studioTimezone } from "@/app/_lib/calendar-date"
import dayjs from "dayjs"
import { headers } from "next/headers"

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return Response.json({ error: "Acesso não autorizado." }, { status: 401 })
  }

  const params = new URL(request.url).searchParams
  const start = params.get("inicio")
  const end = params.get("fim")
  const status = params.get("status")
  if (status !== null && !isBookingStatus(status)) {
    return Response.json({ error: "Status inválido." }, { status: 400 })
  }
  if (
    (start || end) &&
    (!start ||
      !end ||
      !isValidDate(start) ||
      !isValidDate(end) ||
      dayjs.utc(end).diff(dayjs.utc(start), "day") < 1 ||
      dayjs.utc(end).diff(dayjs.utc(start), "day") > 42)
  ) {
    return Response.json({ error: "Período inválido." }, { status: 400 })
  }

  try {
    const conditions: string[] = []
    const values: string[] = []
    if (start && end) {
      values.push(
        dayjs.tz(start, studioTimezone).toISOString(),
        dayjs.tz(end, studioTimezone).toISOString(),
      )
      conditions.push(
        `b."date" >= ($1::timestamptz AT TIME ZONE 'UTC') AND b."date" < ($2::timestamptz AT TIME ZONE 'UTC')`,
      )
    }
    if (status) {
      values.push(status)
      conditions.push(`b."status" = $${values.length}`)
    }
    const result = await pool.query(
      `
      SELECT b."id", b."date" AT TIME ZONE 'UTC' AS "date",
        slot."endsAt" AT TIME ZONE 'UTC' AS "endsAt", b."status",
        customer."name" AS "customerName", customer."email" AS "customerEmail",
        service."name" AS "serviceName", b."notes", b."cancellationReason"
      FROM "Booking" b
      JOIN "User" customer ON customer."id" = b."userId"
      LEFT JOIN "AvailabilitySlot" slot ON slot."id" = b."slotId"
      LEFT JOIN "BarbershopService" service ON service."id" = b."serviceId"
      ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
      ORDER BY b."date" ASC, b."id" ASC
    `,
      values,
    )
    return Response.json(result.rows)
  } catch {
    return Response.json(
      { error: "Não foi possível carregar os agendamentos." },
      { status: 500 },
    )
  }
}
