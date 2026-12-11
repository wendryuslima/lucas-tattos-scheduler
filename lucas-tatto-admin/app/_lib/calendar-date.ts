import type { CalendarView } from "@/app/_types/booking"
import { dateMask } from "@/app/_lib/helpers/date-masks"
import dayjs, { type Dayjs } from "dayjs"
import "dayjs/locale/pt-br"
import timezone from "dayjs/plugin/timezone"
import utc from "dayjs/plugin/utc"

dayjs.extend(utc)
dayjs.extend(timezone)

export const studioTimezone = "America/Sao_Paulo"
export { dateMask } from "@/app/_lib/helpers/date-masks"

export function toCalendarDate(value: string) {
  return new Date(`${value}T12:00:00`)
}

export function isValidDate(value: string | null): value is string {
  return Boolean(
    value &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      dayjs.utc(value).isValid() &&
      dayjs.utc(value).format(dateMask) === value,
  )
}

export function formatStudioDate(value: string, mask: string) {
  return dayjs(value).tz(studioTimezone).format(mask)
}

export function getCalendarRange(selected: Dayjs, view: CalendarView) {
  const monday = (date: Dayjs) => date.subtract((date.day() + 6) % 7, "day")
  const start =
    view === "dia"
      ? selected
      : monday(view === "mes" ? selected.startOf("month") : selected)
  const end =
    view === "dia"
      ? start.add(1, "day")
      : view === "semana"
        ? start.add(7, "day")
        : monday(selected.endOf("month")).add(7, "day")
  return { start, end }
}

export function formatCalendarTitle(
  selected: Dayjs,
  view: CalendarView,
  start: Dayjs,
  end: Dayjs,
) {
  if (view === "dia")
    return selected.locale("pt-br").format("dddd, D [de] MMMM [de] YYYY")
  if (view === "mes") return selected.locale("pt-br").format("MMMM [de] YYYY")
  return `${start.locale("pt-br").format("D [de] MMM")} – ${end.subtract(1, "day").locale("pt-br").format("D [de] MMM [de] YYYY")}`
}
