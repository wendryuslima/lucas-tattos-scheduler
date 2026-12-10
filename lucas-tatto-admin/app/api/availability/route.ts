import { auth, pool } from "@/app/_lib/auth"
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
