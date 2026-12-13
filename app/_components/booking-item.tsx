"use client"

import type { Booking } from "@prisma/client"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import timezone from "dayjs/plugin/timezone"
import { useState } from "react"
import { toast } from "sonner"
import deleteBooking from "../_actions/delete-booking"
import { formatCurrency } from "../_lib/format-currency"
import { studioTimezone } from "../_lib/studio-timezone"
import { Button } from "./ui/button"
import { ButtonLoading } from "./skeletons/button-loading"
import { Card, CardContent } from "./ui/card"

dayjs.extend(utc)
dayjs.extend(timezone)

export type BookingItemData = Pick<
  Booking,
  | "id"
  | "date"
  | "status"
  | "customerName"
  | "customerPhone"
  | "serviceName"
  | "currency"
> & { price: string | null }

export default function BookingItem({ booking }: { booking: BookingItemData }) {
  const [isCancelling, setIsCancelling] = useState(false)
  const canCancel =
    booking.status === "CONFIRMED" && dayjs(booking.date).isAfter(dayjs())
  const cancel = async () => {
    setIsCancelling(true)
    try {
      await deleteBooking(booking.id)
      toast.success("Agendamento cancelado")
    } catch {
      toast.error("Não foi possível cancelar o agendamento")
    } finally {
      setIsCancelling(false)
    }
  }
  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="min-w-0 space-y-2">
          <p className="break-words font-semibold">
            {booking.customerName || "Cliente sem nome"}
          </p>
          <p className="break-words text-sm">
            {booking.serviceName || "Sessão de tatuagem"}
          </p>
          <p className="text-sm text-muted-foreground">
            Telefone: {booking.customerPhone || "Não informado"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {dayjs(booking.date)
              .tz(studioTimezone)
              .format("DD/MM/YYYY [às] HH:mm")}
          </p>
          <p className="text-sm font-semibold">
            Valor:{" "}
            {booking.price === null
              ? "Não informado"
              : formatCurrency(Number(booking.price), booking.currency)}
          </p>
        </div>
        {canCancel && (
          <Button
            className="w-full"
            variant="outline"
            disabled={isCancelling}
            onClick={cancel}
          >
            {isCancelling ? <ButtonLoading label="Cancelando" /> : "Cancelar"}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
