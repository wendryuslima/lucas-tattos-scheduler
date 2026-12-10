export async function getAvailableTimesForDate(
  date: string,
): Promise<string[]> {
  const response = await fetch(
    `/api/availability?date=${encodeURIComponent(date)}`,
    { cache: "no-store" },
  )
  if (!response.ok) throw new Error("Não foi possível carregar os horários")
  const data: { times: string[] } = await response.json()
  return data.times
}
