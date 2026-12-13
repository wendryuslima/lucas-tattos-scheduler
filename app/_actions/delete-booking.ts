"use server"

import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "../_lib/auth"
import { db } from "../_lib/prisma"
import { publishBookingChanged } from "../_lib/booking-events"

const deleteBooking = async (bookingId: string) => {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id
  if (!userId) throw new Error("Usuário não autenticado")

  const result = await db.booking.updateMany({
    where: {
      id: bookingId,
      userId,
      status: "CONFIRMED",
      date: { gt: new Date() },
    },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      cancelledById: userId,
    },
  })
  if (result.count !== 1) throw new Error("Agendamento não encontrado")
  revalidatePath("/bookings")
  revalidatePath("/")
  await publishBookingChanged()
}

export default deleteBooking
