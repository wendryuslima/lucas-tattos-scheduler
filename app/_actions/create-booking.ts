"use server"

import {
  getAvailableTimes,
  getAvailabilitySettings,
  getSlotDate,
} from "@/app/_lib/availability"
import { authOptions } from "@/app/_lib/auth"
import { db } from "@/app/_lib/prisma"
import { Prisma } from "@prisma/client"
import dayjs from "dayjs"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"

interface CreateBookingParams {
  serviceId?: string
  dateKey: string
  time: string
}
export const createBooking = async (params: CreateBookingParams) => {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    throw new Error("Usuário não autenticado")
  }

  try {
    await db.$transaction(
      async (transaction) => {
        const availableTimes = await getAvailableTimes(
          params.dateKey,
          transaction,
        )
        if (!availableTimes.includes(params.time)) {
          throw new Error("Este horário não está mais disponível")
        }

        const [hours, minutes] = params.time.split(":").map(Number)
        const settings = await getAvailabilitySettings(transaction)
        const startsAt = getSlotDate(params.dateKey, hours * 60 + minutes)
        const endsAt = dayjs(startsAt)
          .add(settings.durationMinutes, "minute")
          .toDate()
        const overlappingSlots = await transaction.availabilitySlot.findMany({
          where: {
            startsAt: { lt: endsAt },
            endsAt: { gt: startsAt },
            retiredAt: null,
          },
          include: {
            bookings: { where: { status: { not: "CANCELLED" } } },
          },
        })

        if (
          overlappingSlots.some(
            (slot) => slot.blockedAt || slot.bookings.length,
          )
        ) {
          throw new Error("Este horário não está mais disponível")
        }

        const existingSlot = overlappingSlots.find(
          (slot) =>
            slot.startsAt.getTime() === startsAt.getTime() &&
            slot.endsAt.getTime() === endsAt.getTime(),
        )
        if (!existingSlot && overlappingSlots.length > 0) {
          await transaction.availabilitySlot.updateMany({
            where: { id: { in: overlappingSlots.map((slot) => slot.id) } },
            data: { retiredAt: new Date() },
          })
        }

        const slot =
          existingSlot ??
          (await transaction.availabilitySlot.create({
            data: { startsAt, endsAt },
          }))

        await transaction.booking.create({
          data: {
            userId: (session.user as { id: string }).id,
            serviceId: params.serviceId,
            slotId: slot.id,
            date: startsAt,
          },
        })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  } catch (error) {
    if (error instanceof Error && error.message.includes("disponível"))
      throw error
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      ["P2002", "P2004", "P2034"].includes(error.code)
    ) {
      throw new Error("Este horário não está mais disponível")
    }
    throw new Error("Não foi possível criar o agendamento. Tente novamente.")
  }

  revalidatePath("/")
  revalidatePath("/barbershop/[id]", "page")
  revalidatePath("/bookings")
}

export default createBooking
