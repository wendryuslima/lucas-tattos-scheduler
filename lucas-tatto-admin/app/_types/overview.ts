import type { Booking } from "@/app/_types/booking"

export type TodayBooking = Pick<
  Booking,
  "id" | "date" | "endsAt" | "status" | "customerName" | "serviceName"
>

export type Overview = {
  today: string
  monthBookings: number
  monthCompleted: number
  undatedCompleted: number
  todayBookings: TodayBooking[]
}
