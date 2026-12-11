import type { Booking } from "@/app/_types/booking"
import { fetchWithSession } from "@/app/_lib/fetch-with-session"
import { useEffect, useState } from "react"

export function useBookings(
  start?: string,
  end?: string,
  status?: Booking["status"],
) {
  const rangeKey = `${start ?? ""}/${end ?? ""}/${status ?? ""}`
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{
    key: string
    attempt: number
    bookings: Booking[]
    error: boolean
  } | null>(null)
  const isLoading =
    !result || result.key !== rangeKey || result.attempt !== attempt

  useEffect(() => {
    const controller = new AbortController()
    async function loadBookings() {
      try {
        const params = new URLSearchParams()
        if (start && end) {
          params.set("inicio", start)
          params.set("fim", end)
        }
        if (status) params.set("status", status)
        const response = await fetchWithSession(`/api/bookings?${params}`, {
          cache: "no-store",
          signal: controller.signal,
        })
        if (!response.ok) throw new Error()
        const data: Booking[] = await response.json()
        if (!controller.signal.aborted)
          setResult({ key: rangeKey, attempt, bookings: data, error: false })
      } catch {
        if (!controller.signal.aborted)
          setResult({ key: rangeKey, attempt, bookings: [], error: true })
      }
    }
    loadBookings()
    return () => controller.abort()
  }, [start, end, status, rangeKey, attempt])

  return {
    bookings: isLoading ? [] : result.bookings,
    isLoading,
    hasError: !isLoading && result.error,
    retry: () => setAttempt((value) => value + 1),
  }
}
