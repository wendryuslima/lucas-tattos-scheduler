import { getServerSession } from "next-auth"
import Header from "../_components/header"
import { db } from "../_lib/prisma"
import { authOptions } from "../_lib/auth"

import BookingItem, { type BookingItemData } from "../_components/booking-item"
import type { Prisma } from "@prisma/client"
import Link from "next/link"
import { Button } from "../_components/ui/button"
import { redirect } from "next/navigation"

const toBookingItem = (
  booking: Prisma.BookingGetPayload<{ include: { user: true; service: true } }>,
): BookingItemData => ({
  id: booking.id,
  date: booking.date,
  status: booking.status,
  customerName: booking.customerName ?? booking.user.name,
  customerPhone: booking.customerPhone,
  serviceName: booking.serviceName ?? booking.service?.name ?? null,
  price: (booking.price ?? booking.service?.price)?.toString() ?? null,
  currency: booking.currency,
})

const Bookings = async () => {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    redirect("/login")
  }
  const now = new Date()

  const confirmedBookings = await db.booking.findMany({
    where: {
      userId: (session.user as { id: string }).id,
      status: { not: "CANCELLED" },
      date: {
        gte: now,
      },
    },
    include: {
      user: true,
      service: true,
    },
    orderBy: {
      date: "asc",
    },
  })

  const pastBookings = await db.booking.findMany({
    where: {
      userId: (session.user as { id: string }).id,
      status: { not: "CANCELLED" },
      date: {
        lt: now,
      },
    },
    include: {
      user: true,
      service: true,
    },
    orderBy: { date: "desc" },
  })

  return (
    <>
      <Header />

      <div className="space-y-4 p-5">
        <div className="space-y-4">
          <h1>Agendamentos</h1>
          <Button asChild className="w-full">
            <Link href="/">Novo agendamento</Link>
          </Button>
        </div>

        {confirmedBookings.length === 0 && pastBookings.length === 0 && (
          <p className="text-muted-foreground">
            Você ainda não registrou agendamentos.
          </p>
        )}
        {confirmedBookings.length > 0 && (
          <>
            <h2 className="text-xs font-bold uppercase text-muted-foreground">
              Próximos
            </h2>
            <div className="space-y-3">
              {confirmedBookings.map((booking) => (
                <BookingItem
                  booking={toBookingItem(booking)}
                  key={booking.id}
                />
              ))}
            </div>
          </>
        )}

        {pastBookings.length > 0 && (
          <>
            <h2 className="text-xs font-bold uppercase text-muted-foreground">
              Anteriores
            </h2>
            <div className="space-y-3">
              {pastBookings.map((booking) => (
                <BookingItem
                  booking={toBookingItem(booking)}
                  key={booking.id}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}

export default Bookings
