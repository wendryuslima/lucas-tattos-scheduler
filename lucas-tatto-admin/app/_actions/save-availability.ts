"use server"

import { auth, pool } from "@/app/_lib/auth"
import {
  isAvailabilitySettings,
  type AvailabilitySettings,
} from "@/app/_lib/availability"
import { headers } from "next/headers"

export async function saveAvailability(
  data: AvailabilitySettings,
): Promise<{ success: true } | { error: string }> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return { error: "Acesso não autorizado." }
  }

  if (!isAvailabilitySettings(data)) {
    return { error: "Selecione dias e horários válidos para o atendimento." }
  }

  try {
    await pool.query(
      `INSERT INTO "AvailabilitySettings"
        ("id", "weekdays", "openingMinute", "closingMinute", "durationMinutes", "breakMinutes", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
       ON CONFLICT ("id") DO UPDATE SET
        "weekdays" = EXCLUDED."weekdays",
        "openingMinute" = EXCLUDED."openingMinute",
        "closingMinute" = EXCLUDED."closingMinute",
        "durationMinutes" = EXCLUDED."durationMinutes",
        "breakMinutes" = EXCLUDED."breakMinutes",
        "updatedAt" = CURRENT_TIMESTAMP`,
      [
        "studio",
        data.weekdays,
        data.openingMinute,
        data.closingMinute,
        data.durationMinutes,
        data.breakMinutes,
      ],
    )
    return { success: true }
  } catch {
    return { error: "Não foi possível salvar a disponibilidade." }
  }
}
