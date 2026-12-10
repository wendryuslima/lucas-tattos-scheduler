import type { Barbershop, BarbershopService } from "@prisma/client"
import { formatCurrency } from "../_lib/format-currency"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { Card, CardContent } from "./ui/card"

interface BookingSummaryProps {
  service: Pick<BarbershopService, "name" | "price">
  barbershop: Pick<Barbershop, "name">
  selectedDate: Date
  selectedTime?: string
}

const BookingSummary = ({
  service,
  barbershop,
  selectedDate,
  selectedTime,
}: BookingSummaryProps) => {
  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">{service.name}</h2>
          <p className="text-sm font-bold">
            {formatCurrency(Number(service.price))}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm text-muted-foreground">Data</h2>
          <p className="text-sm">
            {dayjs(selectedDate).locale("pt-br").format("D [de] MMMM")}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm text-muted-foreground">Horário</h2>
          <p className="text-sm">
            {selectedTime ?? dayjs(selectedDate).format("HH:mm")}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm text-muted-foreground">Barbearia</h2>
          <p className="text-sm">{barbershop.name}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default BookingSummary
