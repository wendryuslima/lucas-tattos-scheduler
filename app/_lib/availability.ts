import { db } from "@/app/_lib/prisma"
import type { Prisma, PrismaClient } from "@prisma/client"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import timezone from "dayjs/plugin/timezone"
import { studioTimezone } from "./studio-timezone"

dayjs.extend(utc)
dayjs.extend(timezone)

const defaultSettings = {
  weekdays: [1, 2, 3, 4, 5, 6],
  openingMinute: 600,
  closingMinute: 1140,
  durationMinutes: 120,
  breakMinutes: 30,
}

export function formatMinute(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`
}

type DatabaseClient = PrismaClient | Prisma.TransactionClient

export async function getAvailabilitySettings(client: DatabaseClient = db) {
  return (
    (await client.availabilitySettings.findUnique({
      where: { id: "studio" },
    })) ?? defaultSettings
  )
}

export function getStudioDay(dateKey: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null
  const day = dayjs.tz(`${dateKey} 00:00`, studioTimezone)
  return day.isValid() && day.format("YYYY-MM-DD") === dateKey ? day : null
}

export function getSlotDate(dateKey: string, minutes: number) {
  return dayjs
    .tz(`${dateKey} ${formatMinute(minutes)}`, studioTimezone)
    .toDate()
}

export function getDailyTimes(
  settings: typeof defaultSettings,
  dateKey: string,
) {
  const day = getStudioDay(dateKey)
  if (!day || day.isBefore(dayjs().tz(studioTimezone), "day")) return []

  const weekday = day.day() || 7
  if (!settings.weekdays.includes(weekday)) return []

  const times: string[] = []
  for (
    let start = settings.openingMinute;
    start <= settings.closingMinute && start < 1440;
    start += settings.durationMinutes + settings.breakMinutes
  ) {
    const startsAt = getSlotDate(dateKey, start)
    if (dayjs(startsAt).isAfter(dayjs())) {
      times.push(formatMinute(start))
    }
  }

  return times
}

export async function getAvailableTimes(
  dateKey: string,
  client: DatabaseClient = db,
) {
  const day = getStudioDay(dateKey)
  if (!day) return []

  const settings = await getAvailabilitySettings(client)
  const candidates = getDailyTimes(settings, dateKey)
  if (candidates.length === 0) return []

  const dayStart = day.toDate()
  const lastTime = candidates[candidates.length - 1]
  const [lastHours, lastMinutes] = lastTime.split(":").map(Number)
  const lastEnd = new Date(
    getSlotDate(dateKey, lastHours * 60 + lastMinutes).getTime() +
      settings.durationMinutes * 60_000,
  )
  const [bookings, blockedSlots] = await Promise.all([
    client.booking.findMany({
      where: {
        date: { gte: new Date(dayStart.getTime() - 86_400_000), lt: lastEnd },
        status: { not: "CANCELLED" },
      },
      include: { slot: true },
    }),
    client.availabilitySlot.findMany({
      where: {
        startsAt: { lt: lastEnd },
        endsAt: { gt: dayStart },
        blockedAt: { not: null },
        retiredAt: null,
      },
    }),
  ])

  return candidates.filter((time) => {
    const [hours, minutes] = time.split(":").map(Number)
    const start = getSlotDate(dateKey, hours * 60 + minutes).getTime()
    const end = start + settings.durationMinutes * 60_000

    const hasBooking = bookings.some((booking) => {
      const occupiedStart =
        booking.slot?.startsAt.getTime() ?? booking.date.getTime()
      const occupiedEnd =
        booking.slot?.endsAt.getTime() ??
        occupiedStart + settings.durationMinutes * 60_000
      return start < occupiedEnd && end > occupiedStart
    })
    const isBlocked = blockedSlots.some(
      (slot) => start < slot.endsAt.getTime() && end > slot.startsAt.getTime(),
    )

    return !hasBooking && !isBlocked
  })
}
