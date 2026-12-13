import type { Booking } from "@/app/_types/booking"

export type TodayBooking = Pick<
  Booking,
  "id" | "date" | "endsAt" | "customerName" | "serviceName"
>

export type Overview = {
  today: string
  monthBookings: number
  todayBookings: TodayBooking[]
}
