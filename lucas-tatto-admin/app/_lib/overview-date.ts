import { dateMask, studioTimezone } from "@/app/_lib/calendar-date"
import dayjs from "dayjs"

export function getOverviewRange(now = dayjs()) {
  const today = now.tz(studioTimezone).format(dateMask)
  const calendarDay = dayjs.utc(today)
  const month = calendarDay.startOf("month")
  const boundary = (date: dayjs.Dayjs) =>
    dayjs.tz(date.format(dateMask), studioTimezone).toISOString()

  return {
    today,
    monthStart: boundary(month),
    monthEnd: boundary(month.add(1, "month")),
    dayStart: boundary(calendarDay),
    dayEnd: boundary(calendarDay.add(1, "day")),
  }
}
