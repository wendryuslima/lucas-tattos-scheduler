import { bookingStatuses } from "@/app/_constants/booking-status"
import type { Booking } from "@/app/_types/booking"

export function BookingStatusBadge({ status }: { status: Booking["status"] }) {
  const { label, color, background } = bookingStatuses[status]
  return (
    <span
      className={`inline-flex items-center gap-2 rounded px-2.5 py-1.5 text-xs ${color} ${background}`}
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full bg-current"
      />
      {label}
    </span>
  )
}
