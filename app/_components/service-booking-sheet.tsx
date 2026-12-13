"use client"

import type { Barbershop, BarbershopService } from "@prisma/client"
import BookingForm from "./booking-form"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "./ui/sheet"

interface ServiceBookingSheetProps {
  service: Pick<BarbershopService, "id" | "name" | "price">
  barbershop: Pick<Barbershop, "name">
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ServiceBookingSheet({
  service,
  barbershop,
  open,
  onOpenChange,
}: ServiceBookingSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle>Registrar agendamento</SheetTitle>
          <SheetDescription>
            Informe os dados do cliente para {barbershop.name}.
          </SheetDescription>
        </SheetHeader>
        <BookingForm
          compact
          initialService={{
            id: service.id,
            name: service.name,
            price: String(service.price),
          }}
          onSuccess={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  )
}
