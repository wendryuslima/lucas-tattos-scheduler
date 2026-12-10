import { BookingDayItem } from "@/app/_components/bookings-calendar/booking-day-item"
import type { Booking } from "@/app/_types/booking"
import type { Dayjs } from "dayjs"

export function CalendarDay({
  selected,
  bookings,
}: {
  selected: Dayjs
  bookings: Booking[]
}) {
  return (
    <div className="rounded-lg border border-border bg-panel">
      <div className="border-b border-border px-5 py-4">
        <h3 className="capitalize">
          {selected.locale("pt-br").format("dddd, D [de] MMMM")}
        </h3>
      </div>
      {bookings.length === 0 ? (
        <p className="text-text-secondary p-6 text-sm">
          Nenhum agendamento neste dia.
        </p>
      ) : (
        <ul className="divide-y divide-border px-5">
          {bookings.map((booking) => (
            <BookingDayItem key={booking.id} booking={booking} />
          ))}
        </ul>
      )}
    </div>
  )
}
