import BarberShopDetails from "@/app/_components/barbershop-details"
import Header from "@/app/_components/header"
import MenuItem from "@/app/_components/menu-item"
import PhoneItem from "@/app/_components/phone-item"
import ServiceItem from "@/app/_components/service-item"
import { Button } from "@/app/_components/ui/button"
import { Card, CardContent } from "@/app/_components/ui/card"
import { Sheet, SheetTrigger } from "@/app/_components/ui/sheet"
import { db } from "@/app/_lib/prisma"
import { formatMinute, getAvailabilitySettings } from "@/app/_lib/availability"
import { ChevronLeftIcon, MapPinIcon, MenuIcon, StarIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
;<meta name="viewport" content="width=device-width, initial-scale=1.0"></meta>

interface BarbershopPageProps {
  params: {
    id: string
  }
}

const weekdayNames = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
]

const BarbershopPage = async ({ params }: BarbershopPageProps) => {
  const availability = await getAvailabilitySettings()
  const dayPairs = weekdayNames.map((name, index) => [
    name,
    availability.weekdays.includes(index + 1)
      ? `${formatMinute(availability.openingMinute)} - ${formatMinute(availability.closingMinute)}`
      : "Fechado",
  ])

  const barbershop = await db.barbershop.findUnique({
    where: {
      id: params.id,
    },
    include: {
      services: true,
    },
  })

  if (!barbershop) {
    return notFound()
  }

  return (
    <>
      <Header />
      <div className="flex flex-col gap-4 p-4 md:flex-row">
        {/* Seção de Imagem e Detalhes */}
        <div className="w-full md:w-7/12">
          {/* IMAGEM */}
          <div className="relative h-[250px] w-full md:flex md:h-[400px]">
            <Image
              alt={barbershop.name}
              src={barbershop?.imageUrl}
              fill
              className="object-cover md:rounded-md"
              quality={95}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 50vw"
              priority
            />

            <Button
              size="icon"
              variant="secondary"
              className="absolute left-4 top-4"
              asChild
            >
              <Link href="/">
                <ChevronLeftIcon />
              </Link>
            </Button>

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  size="icon"
                  variant="outline"
                  className="absolute right-4 top-4"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>
              <MenuItem />
            </Sheet>
          </div>

          {/* TÍTULO */}
          <div className="border-b border-solid p-5">
            <h1 className="mb-3">{barbershop.name}</h1>
            <div className="mb-2 flex items-center gap-2">
              <MapPinIcon className="text-confirmed" size={18} />
              <p className="text-sm">{barbershop?.address}</p>
            </div>

            <div className="flex items-center gap-2">
              <StarIcon className="fill-confirmed text-confirmed" size={18} />
              <p className="text-sm">5,0 (499 avaliações)</p>
            </div>
          </div>

          {/* DESCRIÇÃO */}
          <div className="space-y-2 border-b border-solid p-5 md:hidden">
            <h2 className="text-xs font-bold uppercase text-muted-foreground">
              Sobre nós
            </h2>
            <p className="text-justify text-sm">{barbershop?.description}</p>
          </div>

          {/* SERVIÇOS */}
          <div className="flex flex-col space-y-3 border-b border-solid">
            <h2 className="mt-4 text-xs font-bold uppercase text-muted-foreground">
              Serviços
            </h2>
            <div className="space-y-3">
              {barbershop.services.map((service) => (
                <ServiceItem
                  key={service.id}
                  barbershop={JSON.parse(JSON.stringify(barbershop))}
                  service={JSON.parse(JSON.stringify(service))}
                />
              ))}
            </div>
          </div>

          {/* TELEFONES */}
          <div className="space-y-3 p-5">
            {barbershop.phones.map((phone) => (
              <PhoneItem key={phone} phone={phone} />
            ))}
          </div>
        </div>

        <Card className="hidden h-fit w-[50%] md:block">
          <CardContent className="w-[100%]">
            <div className="w-full space-y-4 border-b border-solid py-3">
              <BarberShopDetails key={barbershop.id} barbershop={barbershop} />
              <div className="justify-center">
                <h2 className="text-xl uppercase">Sobre nós</h2>
                <p className="text-sm text-muted-foreground">
                  {barbershop.description}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-b border-solid py-3">
              {barbershop.phones.map((phone) => (
                <PhoneItem key={phone} phone={phone} />
              ))}
            </div>

            <div className="mt-5 space-y-2 pt-4">
              {dayPairs.map(([day, time], index) => (
                <div key={index} className="flex justify-between p-2">
                  <span className="text-muted-foreground">{day}</span>
                  <span>{time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default BarbershopPage
