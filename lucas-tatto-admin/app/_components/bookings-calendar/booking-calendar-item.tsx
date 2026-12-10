import { bookingStatuses } from "@/app/_constants/booking-status"
import { formatStudioDate } from "@/app/_lib/calendar-date"
import { timeMask } from "@/app/_lib/helpers/date-masks"
import type { Booking } from "@/app/_types/booking"
import { Button } from "@/components/ui/button"

export function BookingCalendarItem({
  booking,
  onSelect,
}: {
  booking: Booking
  onSelect: () => void
}) {
  const status = bookingStatuses[booking.status]
  return (
    <li>
      <Button
        variant="ghost"
        className={`h-auto w-full justify-start whitespace-normal rounded-sm border-l-2 p-2 text-left ${status.border} ${status.background}`}
        onClick={onSelect}
      >
        <span className="min-w-0">
          <span className={`block text-xs ${status.color}`}>
            {formatStudioDate(booking.date, timeMask)}
          </span>
          <span className="mt-2 block truncate text-xs font-semibold">
            {booking.customerName || "Cliente sem nome"}
          </span>
          <span className="text-text-secondary mt-1 block truncate text-xs font-normal">
            {booking.serviceName || "Sessão de tatuagem"}
          </span>
        </span>
      </Button>
    </li>
  )
}
