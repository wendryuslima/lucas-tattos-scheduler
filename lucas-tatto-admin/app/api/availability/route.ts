import { auth, pool } from "@/app/_lib/auth"
import { isAvailabilitySettings } from "@/app/_lib/availability"
import { headers } from "next/headers"

async function hasSession() {
  return Boolean(await auth.api.getSession({ headers: await headers() }))
}

export async function GET() {
  if (!(await hasSession())) {
    return Response.json({ error: "Acesso não autorizado." }, { status: 401 })
  }

  try {
    const result = await pool.query(
      'SELECT "weekdays", "openingMinute", "closingMinute", "durationMinutes", "breakMinutes" FROM "AvailabilitySettings" WHERE "id" = $1',
      ["studio"],
    )
    return Response.json(result.rows[0] ?? null)
  } catch {
    return Response.json(
      { error: "Não foi possível carregar a disponibilidade." },
      { status: 500 },
    )
  }
}

export async function PUT(request: Request) {
  if (!(await hasSession())) {
    return Response.json({ error: "Acesso não autorizado." }, { status: 401 })
  }

  let data: unknown
  try {
    data = await request.json()
  } catch {
    return Response.json({ error: "Dados inválidos." }, { status: 400 })
  }

  if (!isAvailabilitySettings(data)) {
    return Response.json(
      { error: "Selecione dias e horários válidos para o atendimento." },
      { status: 400 },
    )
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
    return Response.json(data)
  } catch {
    return Response.json(
      { error: "Não foi possível salvar a disponibilidade." },
      { status: 500 },
    )
  }
}
