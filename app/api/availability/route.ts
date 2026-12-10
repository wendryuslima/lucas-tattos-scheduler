import { getAvailableTimes, getStudioDay } from "@/app/_lib/availability"

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date")
  if (!date || !getStudioDay(date)) {
    return Response.json(
      { error: "Informe uma data válida no formato AAAA-MM-DD." },
      { status: 400 },
    )
  }

  try {
    const times = await getAvailableTimes(date)
    return Response.json(
      { times },
      { headers: { "Cache-Control": "no-store" } },
    )
  } catch {
    return Response.json(
      { error: "Não foi possível carregar os horários." },
      { status: 500 },
    )
  }
}
