import type { BarbershopService } from "@prisma/client"
import Image from "next/image"
import { formatCurrency } from "../_lib/format-currency"
import { Button } from "./ui/button"
import { Card, CardContent } from "./ui/card"

interface ServiceCardItemProps {
  service: Pick<
    BarbershopService,
    "name" | "description" | "imageUrl" | "price"
  >
  onReserveClick: () => void
}

const ServiceCardItem = ({ service, onReserveClick }: ServiceCardItemProps) => {
  return (
    <Card className="mb-3">
      <CardContent className="p-3">
        <div className="mb-3 flex items-center gap-2 p-5">
          <div className="relative min-h-[110px] min-w-[110px]">
            <Image
              src={service.imageUrl}
              fill
              className="rounded-lg object-cover"
              alt={service.name}
            />
          </div>

          <div className="flex w-full flex-col justify-between">
            <h3 className="font-semibold">{service.name}</h3>
            <p className="text-sm text-muted-foreground">
              {service.description}
            </p>
            <div className="mt-3 flex flex-col items-start gap-2">
              <p className="text-display-number text-sm text-confirmed">
                {formatCurrency(Number(service.price))}
              </p>
              <Button onClick={onReserveClick} variant="secondary" size="sm">
                Reservar
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ServiceCardItem
