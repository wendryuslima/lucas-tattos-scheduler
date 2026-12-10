import { BookingStatusBadge } from "@/app/_components/bookings-list/booking-status-badge"
import { bookingStatuses } from "@/app/_constants/booking-status"
import { formatStudioDate } from "@/app/_lib/calendar-date"
import { timeMask } from "@/app/_lib/helpers/date-masks"
import type { TodayBooking } from "@/app/_types/overview"
import dayjs from "dayjs"

export function TodayBookingItem({ booking }: { booking: TodayBooking }) {
  const duration = booking.endsAt
    ? dayjs(booking.endsAt).diff(dayjs(booking.date), "minute")
    : null
  const durationLabel =
    duration === null
      ? null
      : duration < 60
        ? `${duration}min`
        : `${Math.floor(duration / 60)}h${duration % 60 ? String(duration % 60).padStart(2, "0") : ""}`

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)_max-content] items-center gap-x-2 py-7 sm:grid-cols-[5.5rem_minmax(0,1fr)_max-content] sm:gap-x-5 sm:py-8">
      <div>
        <time
          dateTime={booking.date}
          className="font-brand text-sm font-semibold tabular-nums sm:text-base"
        >
          {formatStudioDate(booking.date, timeMask)}
        </time>
        {duration !== null && duration > 0 && (
          <p className="text-text-subtle mt-2 whitespace-nowrap text-[9px] leading-relaxed sm:text-xs">
            {durationLabel} de sessão
          </p>
        )}
      </div>
      <div
        className={`min-w-0 border-l-2 py-0.5 pl-2.5 sm:pl-4 ${bookingStatuses[booking.status].border}`}
      >
        <p className="break-words text-[11px] font-semibold sm:text-sm">
          {booking.customerName || "Cliente sem nome"}
        </p>
        <p className="text-text-secondary mt-2 break-words text-[9px] sm:text-xs">
          {booking.serviceName || "Sessão de tatuagem"}
        </p>
      </div>
      <div>
        <BookingStatusBadge
          status={booking.status}
          className="gap-1 whitespace-nowrap px-1.5 text-[8px] sm:gap-2 sm:px-2.5 sm:text-xs [&>span]:size-1 sm:[&>span]:size-1.5"
        />
      </div>
    </li>
  )
}
