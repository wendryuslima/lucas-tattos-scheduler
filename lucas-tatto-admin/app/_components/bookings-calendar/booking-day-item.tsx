import { bookingStatuses } from "@/app/_constants/booking-status"
import { formatStudioDate } from "@/app/_lib/calendar-date"
import { timeMask } from "@/app/_lib/helpers/date-masks"
import type { Booking } from "@/app/_types/booking"
import dayjs from "dayjs"

export function BookingDayItem({ booking }: { booking: Booking }) {
  const status = bookingStatuses[booking.status]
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
      <div className={`min-w-0 flex-1 border-l-2 pl-4 ${status.border}`}>
        <p className="font-semibold">
          {booking.customerName || "Cliente sem nome"}
        </p>
        <p className="text-text-secondary mt-1 break-all text-xs">
          {booking.customerEmail}
        </p>
        <p className="text-text-secondary mt-2 text-sm">
          {booking.serviceName || "Sessão de tatuagem"}
        </p>
        {booking.notes && (
          <p className="text-text-secondary mt-2 whitespace-pre-wrap text-sm">
            {booking.notes}
          </p>
        )}
        {booking.cancellationReason && (
          <p className="text-text-secondary mt-2 text-sm">
            Motivo: {booking.cancellationReason}
          </p>
        )}
      </div>
      <span
        className={`bg-surface-secondary h-fit rounded px-3 py-1.5 text-xs ${status.color}`}
      >
        ● {status.label}
      </span>
    </li>
  )
}
