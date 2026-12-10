import { CalendarDay } from "@/app/_components/bookings-calendar/calendar-day"
import { dateMask, formatStudioDate } from "@/app/_lib/calendar-date"
import type { Booking, CalendarView } from "@/app/_types/booking"
import { Button } from "@/components/ui/button"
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

export function MobileCalendar({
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
  const selectedKey = selected.format(dateMask)
  const counts = new Map<string, number>()
  for (const booking of bookings) {
    const date = formatStudioDate(booking.date, dateMask)
    counts.set(date, (counts.get(date) ?? 0) + 1)
  }
  const selectedBookings = bookings.filter(
    (booking) => formatStudioDate(booking.date, dateMask) === selectedKey,
  )

  return (
    <div className="space-y-4 xl:hidden">
      <div className="rounded-lg border border-border bg-panel p-2">
        <div className="grid grid-cols-7">
          {Array.from({ length: 7 }, (_, index) => (
            <div
              key={index}
              className="text-text-secondary py-2 text-center text-xs capitalize"
            >
              {start.add(index, "day").locale("pt-br").format("dd")}
            </div>
          ))}
          {days.map((day) => {
            const date = day.format(dateMask)
            const count = counts.get(date) ?? 0
            const isSelected = date === selectedKey
            const isOutsideMonth =
              view === "mes" && day.month() !== selected.month()
            return (
              <Button
                key={date}
                variant="ghost"
                aria-pressed={isSelected}
                aria-label={`${day.format("DD/MM/YYYY")}, ${count} ${count === 1 ? "agendamento" : "agendamentos"}${date === today ? ", hoje" : ""}`}
                onClick={() => onSelect(date)}
                className={`mx-auto flex h-12 w-full min-w-0 max-w-14 flex-col gap-1 rounded-md p-1 ${isSelected ? "bg-primary text-primary-foreground hover:bg-primary/90" : isOutsideMonth ? "text-text-subtle" : "text-foreground"}`}
              >
                <span
                  className={
                    date === today && !isSelected
                      ? "font-bold underline underline-offset-4"
                      : ""
                  }
                >
                  {day.date()}
                </span>
                <span
                  aria-hidden="true"
                  className={`size-1 rounded-full ${count ? (isSelected ? "bg-primary-foreground" : "bg-confirmed") : "bg-transparent"}`}
                />
              </Button>
            )
          })}
        </div>
      </div>
      <CalendarDay selected={selected} bookings={selectedBookings} />
    </div>
  )
}
