import { bookingStatuses } from "@/app/_constants/booking-status"

export function BookingStatusLegend() {
  return (
    <div className="text-text-secondary mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
      {Object.values(bookingStatuses).map((status) => (
        <span key={status.label}>
          <span className={status.color}>●</span> {status.label}
        </span>
      ))}
    </div>
  )
}
