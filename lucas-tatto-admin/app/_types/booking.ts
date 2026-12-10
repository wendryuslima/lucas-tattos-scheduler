export type CalendarView = "mes" | "semana" | "dia"

export type Booking = {
  id: string
  date: string
  endsAt: string | null
  status: "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW"
  customerName: string | null
  customerEmail: string
  serviceName: string | null
  notes: string | null
  cancellationReason: string | null
}
