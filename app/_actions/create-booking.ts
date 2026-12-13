"use server"

import { authOptions } from "@/app/_lib/auth"
import { parseBookingInput, type BookingInput } from "@/app/_lib/booking-input"
import { db } from "@/app/_lib/prisma"
import { publishBookingChanged } from "@/app/_lib/booking-events"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"

export const createBooking = async (params: BookingInput) => {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string } | undefined)?.id
  if (!userId) {
    throw new Error("Usuário não autenticado")
  }

  const details = parseBookingInput(params)
  try {
    await db.booking.create({ data: { ...details, userId } })
  } catch {
    throw new Error("Não foi possível criar o agendamento. Tente novamente.")
  }

  revalidatePath("/")
  revalidatePath("/barbershop/[id]", "page")
  revalidatePath("/bookings")
  await publishBookingChanged()
}

export default createBooking
