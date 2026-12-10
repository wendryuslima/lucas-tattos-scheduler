"use client"

import type { Barbershop, BarbershopService } from "@prisma/client"
import dayjs from "dayjs"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { createBooking } from "../_actions/create-booking"
import { getAvailableTimesForDate } from "../_lib/fetch-available-times"
import BookingSummary from "./booking-summary"
import ServiceBookingCalendar from "./service-booking-calendar"
import ServiceBookingTimes from "./service-booking-times"
import { Button } from "./ui/button"
import { ButtonLoading } from "./skeletons/button-loading"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet"

interface ServiceBookingSheetProps {
  service: Pick<BarbershopService, "id" | "name" | "price">
  barbershop: Pick<Barbershop, "name">
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ServiceBookingSheet = ({
  service,
  barbershop,
  open,
  onOpenChange,
}: ServiceBookingSheetProps) => {
  const [selectedDay, setSelectedDay] = useState<Date>()
  const [selectedTime, setSelectedTime] = useState<string>()
  const [availableTimes, setAvailableTimes] = useState<string[]>([])
  const [isLoadingTimes, setIsLoadingTimes] = useState(false)
  const [isCreatingBooking, setIsCreatingBooking] = useState(false)

  useEffect(() => {
    if (!selectedDay) return

    let isActive = true
    setIsLoadingTimes(true)

    getAvailableTimesForDate(dayjs(selectedDay).format("YYYY-MM-DD"))
      .then((times) => {
        if (isActive) setAvailableTimes(times)
      })
      .catch(() => {
        if (isActive) {
          setAvailableTimes([])
          toast.error("Erro ao carregar horários disponíveis")
        }
      })
      .finally(() => {
        if (isActive) setIsLoadingTimes(false)
      })

    return () => {
      isActive = false
    }
  }, [selectedDay])

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setSelectedDay(undefined)
      setSelectedTime(undefined)
      setAvailableTimes([])
      setIsLoadingTimes(false)
    }
    onOpenChange(isOpen)
  }

  const handleDateSelect = (date: Date | undefined) => {
    setIsLoadingTimes(Boolean(date))
    setSelectedDay(date)
    setSelectedTime(undefined)
    setAvailableTimes([])
  }

  const handleCreateBooking = async () => {
    if (!selectedDay || !selectedTime) return

    setIsCreatingBooking(true)
    try {
      await createBooking({
        serviceId: service.id,
        dateKey: dayjs(selectedDay).format("YYYY-MM-DD"),
        time: selectedTime,
      })
      toast.success("Reserva criada com sucesso!")
      handleOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao reservar")
      const times = await getAvailableTimesForDate(
        dayjs(selectedDay).format("YYYY-MM-DD"),
      ).catch(() => [])
      setAvailableTimes(times)
      setSelectedTime(undefined)
    } finally {
      setIsCreatingBooking(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="w-full max-w-full overflow-y-auto overflow-x-scroll md:w-auto [&::-webkit-scrollbar]:hidden">
        <SheetHeader>
          <SheetTitle>Fazer reserva</SheetTitle>
        </SheetHeader>

        <ServiceBookingCalendar
          selectedDay={selectedDay}
          onSelect={handleDateSelect}
        />

        {selectedDay && (
          <ServiceBookingTimes
            times={availableTimes}
            selectedTime={selectedTime}
            isLoading={isLoadingTimes}
            onSelect={setSelectedTime}
          />
        )}

        {selectedDay && selectedTime && (
          <>
            <div className="p-5">
              <BookingSummary
                service={service}
                barbershop={barbershop}
                selectedDate={selectedDay}
                selectedTime={selectedTime}
              />
            </div>
            <SheetFooter className="px-5">
              <Button
                type="button"
                onClick={handleCreateBooking}
                disabled={isCreatingBooking}
              >
                {isCreatingBooking ? (
                  <ButtonLoading label="Agendando" />
                ) : (
                  "Confirmar"
                )}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export default ServiceBookingSheet
