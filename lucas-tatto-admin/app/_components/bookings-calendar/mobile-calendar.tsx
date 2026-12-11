import { CalendarDay } from "@/app/_components/bookings-calendar/calendar-day"
import { CalendarGrid } from "@/app/_components/bookings-calendar/calendar-grid"
import { dateMask, formatStudioDate } from "@/app/_lib/calendar-date"
import type { ComponentProps } from "react"

export function MobileCalendar(props: ComponentProps<typeof CalendarGrid>) {
  const selectedBookings = props.bookings.filter(
    (booking) =>
      formatStudioDate(booking.date, dateMask) ===
      props.selected.format(dateMask),
  )

  return (
    <div className="space-y-4 xl:hidden">
      <CalendarGrid {...props} compact />
      <CalendarDay selected={props.selected} bookings={selectedBookings} />
    </div>
  )
}
