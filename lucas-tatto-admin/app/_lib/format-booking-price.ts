import type { Booking } from "@/app/_types/booking"

export function formatBookingPrice(
  booking: Pick<Booking, "price" | "currency">,
) {
  if (booking.price == null) return "Valor não informado"
  return Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: booking.currency,
  }).format(Number(booking.price))
}
