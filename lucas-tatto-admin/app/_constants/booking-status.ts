import type { Booking } from "@/app/_types/booking"

export function isBookingStatus(
  value: string | null,
): value is Booking["status"] {
  return value !== null && Object.hasOwn(bookingStatuses, value)
}

export const bookingStatuses: Record<
  Booking["status"],
  { label: string; color: string; border: string; background: string }
> = {
  CONFIRMED: {
    label: "Confirmado",
    color: "text-confirmed",
    border: "border-confirmed",
    background: "bg-confirmed-background",
  },
  CANCELLED: {
    label: "Cancelado",
    color: "text-cancelled",
    border: "border-cancelled",
    background: "bg-surface-secondary",
  },
  COMPLETED: {
    label: "Concluído",
    color: "text-foreground",
    border: "border-text-secondary",
    background: "bg-surface-secondary",
  },
  NO_SHOW: {
    label: "Não compareceu",
    color: "text-pending",
    border: "border-pending",
    background: "bg-pending-background",
  },
}
