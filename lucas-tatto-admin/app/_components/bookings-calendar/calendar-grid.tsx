import { CalendarGridDay } from "@/app/_components/bookings-calendar/calendar-grid-day"
import { dateMask, formatStudioDate } from "@/app/_lib/calendar-date"
import type { Booking, CalendarView } from "@/app/_types/booking"
import type { Dayjs } from "dayjs"

type Props = {
  start: Dayjs
  end: Dayjs
  selected: Dayjs
  view: CalendarView
  today: string
  bookings: Booking[]
  onSelect: (date: string) => void
}

export function CalendarGrid({
  start,
  end,
  selected,
  view,
  today,
  bookings,
  onSelect,
}: Props) {
  const days = Array.from({ length: end.diff(start, "day") }, (_, index) =>
    start.add(index, "day"),
  )
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <div className="grid min-w-[770px] grid-cols-7">
        {Array.from({ length: 7 }, (_, index) => (
          <div
            key={index}
            className="text-text-secondary border-b border-border px-3 py-4 text-center text-xs capitalize"
          >
            {start.add(index, "day").locale("pt-br").format("dddd")}
          </div>
        ))}
        {days.map((day) => (
          <CalendarGridDay
            key={day.format(dateMask)}
            day={day}
            today={today}
            isOutsideMonth={view === "mes" && day.month() !== selected.month()}
            bookings={bookings.filter(
              (booking) =>
                formatStudioDate(booking.date, dateMask) ===
                day.format(dateMask),
            )}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  )
}
