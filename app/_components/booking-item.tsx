"use client"

import type { Booking } from "@prisma/client"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import timezone from "dayjs/plugin/timezone"
import { useState } from "react"
import { toast } from "sonner"
import deleteBooking from "../_actions/delete-booking"
import { Button } from "./ui/button"
import { ButtonLoading } from "./skeletons/button-loading"
import { Card, CardContent } from "./ui/card"

dayjs.extend(utc)
dayjs.extend(timezone)

export default function BookingItem({ booking }: { booking: Booking }) {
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
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="font-semibold">Sessão de tatuagem</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {dayjs(booking.date)
              .tz("America/Sao_Paulo")
              .format("DD/MM/YYYY [às] HH:mm")}
          </p>
        </div>
        {canCancel && (
          <Button variant="outline" disabled={isCancelling} onClick={cancel}>
            {isCancelling ? <ButtonLoading label="Cancelando" /> : "Cancelar"}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
