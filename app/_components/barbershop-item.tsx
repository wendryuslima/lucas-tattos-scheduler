import { Barbershop } from "@prisma/client"
import { Card, CardContent } from "./ui/card"
import Image from "next/image"
import { Button } from "./ui/button"
import { StarIcon } from "lucide-react"
import { Badge } from "./ui/badge"
import Link from "next/link"

interface BarberShopItemProps {
  barbershop: Barbershop
}

const BarberShopItem = ({ barbershop }: BarberShopItemProps) => {
  return (
    <Card className="min-w-[159px]">
      <CardContent className="p-0 px-1 pt-1">
        {/* {Image} */}
        <div className="relative h-[159px] w-full">
          <Image
            fill
            className="object-cover"
            src={barbershop.imageUrl}
            alt="barber"
          />

          <Badge
            className="absolute left-2 top-2 space-x-1"
            variant="secondary"
          >
            <StarIcon size={12} className="fill-confirmed text-confirmed" />
            <p className="text-sm font-semibold">5,0</p>
          </Badge>
        </div>

        <div className="px-1 py-3">
          <h3 className="truncate font-semibold">{barbershop.name}</h3>
          <p className="truncate text-sm text-muted-foreground">
            {barbershop.address}
          </p>
          <Button variant="secondary" className="mt-3 w-full">
            <Link href={`barbershop/${barbershop.id}`}>Reservar</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default BarberShopItem
