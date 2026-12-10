import { BookingCalendarItem } from "@/app/_components/bookings-calendar/booking-calendar-item"
import { dateMask } from "@/app/_lib/calendar-date"
import type { Booking } from "@/app/_types/booking"
import { Button } from "@/components/ui/button"
import type { Dayjs } from "dayjs"

type Props = {
  day: Dayjs
  today: string
  isOutsideMonth: boolean
  bookings: Booking[]
  onSelect: (date: string) => void
}

export function CalendarGridDay({
  day,
  today,
  isOutsideMonth,
  bookings,
  onSelect,
}: Props) {
  const date = day.format(dateMask)
  return (
    <div
      className={`min-h-36 border-b border-r border-border p-2 last:border-r-0 ${isOutsideMonth ? "bg-panel/50" : "bg-background"}`}
    >
      <Button
        variant="ghost"
        size="sm"
        className={`mb-2 h-8 w-8 p-0 ${date === today ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-text-secondary"}`}
        aria-label={`Ver dia ${day.format("DD/MM/YYYY")}`}
        onClick={() => onSelect(date)}
      >
        {day.date()}
      </Button>
      <ul className="space-y-1">
        {bookings.map((booking) => (
          <BookingCalendarItem
            key={booking.id}
            booking={booking}
            onSelect={() => onSelect(date)}
          />
        ))}
      </ul>
    </div>
  )
}
