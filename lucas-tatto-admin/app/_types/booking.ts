export type CalendarView = "mes" | "semana" | "dia"

export type Booking = {
  id: string
  date: string
  endsAt: string | null
  customerName: string | null
  customerEmail: string
  serviceName: string | null
  notes: string | null
}
