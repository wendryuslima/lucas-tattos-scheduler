import { BookingCalendarItem } from "@/app/_components/bookings-calendar/booking-calendar-item"
import {
  dateMask,
  formatStudioDate,
  toCalendarDate,
} from "@/app/_lib/calendar-date"
import { cn } from "@/app/_lib/utils"
import type { Booking, CalendarView } from "@/app/_types/booking"
import { Calendar, CalendarDayButton } from "@/components/ui/calendar"
import dayjs, { type Dayjs } from "dayjs"
import { createContext, useContext } from "react"
import type { DayProps, DayButtonProps, WeekProps } from "react-day-picker"

type Props = {
  start: Dayjs
  end: Dayjs
  selected: Dayjs
  view: CalendarView
  today: string
  bookings: Booking[]
  onSelect: (date: string) => void
  compact?: boolean
}

type CalendarContextValue = Pick<Props, "compact" | "onSelect"> & {
  bookingsByDate: Map<string, Booking[]>
  selectedKey: string
  view: CalendarView
}

const CalendarContext = createContext<CalendarContextValue | null>(null)

function useCalendarContext() {
  const context = useContext(CalendarContext)
  if (!context) throw new Error("Calendário de agendamentos indisponível.")
  return context
}

function BookingCalendarWeek({ week, ...props }: WeekProps) {
  const { selectedKey, view } = useCalendarContext()
  if (
    view === "semana" &&
    !week.days.some((day) => dayjs(day.date).format(dateMask) === selectedKey)
  )
    return <></>

  return <tr {...props} />
}

function BookingCalendarCell({ day, modifiers, children, ...props }: DayProps) {
  const { bookingsByDate, compact, onSelect } = useCalendarContext()
  const date = dayjs(day.date).format(dateMask)
  const bookings = bookingsByDate.get(date) ?? []

  return (
    <td {...props} data-outside={modifiers.outside || undefined}>
      {children}
      {!compact && (
        <ul className="mt-2 space-y-1">
          {bookings.map((booking) => (
            <BookingCalendarItem
              key={booking.id}
              booking={booking}
              onSelect={() => onSelect(date)}
            />
          ))}
        </ul>
      )}
    </td>
  )
}

function BookingDateButton({
  day,
  modifiers,
  className,
  ...props
}: DayButtonProps) {
  const { bookingsByDate, compact } = useCalendarContext()
  const count =
    bookingsByDate.get(dayjs(day.date).format(dateMask))?.length ?? 0

  return (
    <CalendarDayButton
      {...props}
      day={day}
      modifiers={modifiers}
      aria-label={`${dayjs(day.date).format("DD/MM/YYYY")}, ${count} ${count === 1 ? "agendamento" : "agendamentos"}${modifiers.today ? ", hoje" : ""}`}
      className={cn(
        className,
        compact ? "aspect-auto h-12 min-w-0" : "size-8 min-w-0",
      )}
    >
      <span>{day.date.getDate()}</span>
      {compact && (
        <span
          aria-hidden="true"
          className={cn(
            "size-1 rounded-full",
            count
              ? modifiers.selected
                ? "bg-primary-foreground"
                : "bg-yellow-400"
              : "bg-transparent",
          )}
        />
      )}
    </CalendarDayButton>
  )
}

export function CalendarGrid({
  start,
  end,
  selected,
  view,
  today,
  bookings,
  onSelect,
  compact = false,
}: Props) {
  const selectedKey = selected.format(dateMask)
  const selectedDate = toCalendarDate(selectedKey)
  const bookingsByDate = new Map<string, Booking[]>()
  for (const booking of bookings) {
    const date = formatStudioDate(booking.date, dateMask)
    const entries = bookingsByDate.get(date) ?? []
    entries.push(booking)
    bookingsByDate.set(date, entries)
  }

  return (
    <CalendarContext.Provider
      value={{ bookingsByDate, compact, onSelect, selectedKey, view }}
    >
      <Calendar
        mode="single"
        required
        selected={selectedDate}
        month={selectedDate}
        today={toCalendarDate(today)}
        hideNavigation
        showOutsideDays
        hidden={
          view === "semana"
            ? {
                before: toCalendarDate(start.format(dateMask)),
                after: toCalendarDate(end.subtract(1, "day").format(dateMask)),
              }
            : undefined
        }
        onSelect={(date) => onSelect(dayjs(date).format(dateMask))}
        className={cn(
          "w-full rounded-lg border border-border",
          compact ? "bg-panel p-2" : "p-0",
        )}
        classNames={{
          month_caption: "sr-only",
          months: "relative flex w-full flex-col",
          month: "flex w-full flex-col",
          weekdays: "grid grid-cols-7 border-b border-border",
          weekday:
            "text-text-secondary py-3 text-center text-xs font-normal capitalize",
          week: "grid grid-cols-7",
          day: cn(
            "group/day relative min-w-0 text-center",
            compact
              ? "p-1"
              : "min-h-36 border-b border-r border-border p-2 text-left last:border-r-0 data-[outside=true]:bg-panel/50",
          ),
          today: "bg-accent/50",
        }}
        components={{
          Week: BookingCalendarWeek,
          Day: BookingCalendarCell,
          DayButton: BookingDateButton,
        }}
      />
    </CalendarContext.Provider>
  )
}
