export type CalendarView = "mes" | "semana" | "dia"

export type Booking = {
  id: string
  date: string
  endsAt: string | null
  customerName: string | null
  customerPhone: string | null
  customerEmail: string
  serviceName: string | null
  price: string | null
  currency: "BRL" | "EUR"
  notes: string | null
}
