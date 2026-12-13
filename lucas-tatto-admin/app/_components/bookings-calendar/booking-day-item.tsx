import { formatStudioDate } from "@/app/_lib/calendar-date"
import { timeMask } from "@/app/_lib/helpers/date-masks"
import { formatBookingPrice } from "@/app/_lib/format-booking-price"
import type { Booking } from "@/app/_types/booking"
import dayjs from "dayjs"

export function BookingDayItem({ booking }: { booking: Booking }) {
  const duration = booking.endsAt
    ? dayjs(booking.endsAt).diff(dayjs(booking.date), "minute")
    : null
  return (
    <li className="flex flex-wrap gap-5 py-6 sm:flex-nowrap">
      <div className="w-16 shrink-0">
        <p className="font-semibold">
          {formatStudioDate(booking.date, timeMask)}
        </p>
        {duration !== null && (
          <p className="text-text-subtle mt-2 text-xs">
            {duration} min de sessão
          </p>
        )}
      </div>
      <div className="min-w-0 flex-1 border-l-2 border-yellow-400 pl-4">
        <p className="font-semibold">
          {booking.customerName || "Cliente sem nome"}
        </p>
        <p className="text-text-secondary mt-1 break-words text-xs">
          Telefone: {booking.customerPhone || "Não informado"}
        </p>
        <p className="text-text-secondary mt-2 text-sm">
          {booking.serviceName || "Sessão de tatuagem"}
        </p>
        <p className="mt-2 text-sm font-semibold">
          {formatBookingPrice(booking)}
        </p>
        {booking.notes && (
          <p className="text-text-secondary mt-2 whitespace-pre-wrap text-sm">
            {booking.notes}
          </p>
        )}
      </div>
    </li>
  )
}
