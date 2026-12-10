"use client"

import dayjs from "dayjs"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { createBooking } from "../_actions/create-booking"
import { getAvailableTimesForDate } from "../_lib/fetch-available-times"
import ServiceBookingCalendar from "./service-booking-calendar"
import ServiceBookingTimes from "./service-booking-times"
import SigInDialog from "./sign-in-dialog"
import { Button } from "./ui/button"
import { ButtonLoading } from "./skeletons/button-loading"
import { Card, CardContent } from "./ui/card"
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog"

export default function BookingForm() {
  const { data: session, status } = useSession()
  const [day, setDay] = useState<Date>()
  const [time, setTime] = useState<string>()
  const [times, setTimes] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    if (!day) return
    let active = true
    setIsLoading(true)
    setLoadError(false)
    getAvailableTimesForDate(dayjs(day).format("YYYY-MM-DD"))
      .then((available) => {
        if (active) setTimes(available)
      })
      .catch(() => {
        if (active) {
          setTimes([])
          setLoadError(true)
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [day, refresh])

  const handleBooking = async () => {
    if (!day || !time || isSaving) return
    setIsSaving(true)
    try {
      await createBooking({ dateKey: dayjs(day).format("YYYY-MM-DD"), time })
      toast.success("Agendamento confirmado!")
      setTime(undefined)
      setRefresh((value) => value + 1)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não foi possível agendar",
      )
      setTime(undefined)
      setRefresh((value) => value + 1)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 md:gap-10 md:p-8">
        <div className="min-w-0">
          <h2 className="mt-2 text-xl">Escolha um dia</h2>
          <ServiceBookingCalendar
            selectedDay={day}
            onSelect={(selected) => {
              setIsLoading(Boolean(selected))
              setDay(selected)
              setTime(undefined)
              setTimes([])
            }}
          />
        </div>
        <div className="flex min-w-0 flex-col border-t pt-6 md:border-l md:border-t-0 md:pl-10 md:pt-0">
          <h2 className="mt-2 text-xl">Escolha um horário</h2>
          <p className="mb-6 mt-2 text-sm text-muted-foreground">
            Horários de Brasília, definidos pelo estúdio.
          </p>
          {!day ? (
            <p className="text-sm text-muted-foreground">
              Selecione uma data para ver os horários disponíveis.
            </p>
          ) : loadError ? (
            <p className="text-sm text-destructive">
              Não foi possível carregar os horários. Selecione a data novamente.
            </p>
          ) : (
            <ServiceBookingTimes
              times={times}
              selectedTime={time}
              isLoading={isLoading}
              onSelect={setTime}
            />
          )}
          {day && time && (
            <p className="mb-6 text-sm">
              Sua sessão:{" "}
              <strong>
                {dayjs(day).format("DD/MM/YYYY")} às {time}
              </strong>
            </p>
          )}
          <div className="mt-auto w-full pt-6">
            {session?.user ? (
              <Button
                className="w-full"
                disabled={!day || !time || isSaving || isLoading}
                onClick={handleBooking}
              >
                {isSaving ? (
                  <ButtonLoading label="Agendando" />
                ) : (
                  "Confirmar agendamento"
                )}
              </Button>
            ) : (
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="w-full" disabled={status === "loading"}>
                    {status === "loading" ? (
                      <ButtonLoading label="Carregando" />
                    ) : (
                      "Entrar para agendar"
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <SigInDialog />
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
