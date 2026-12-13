"use client"

import type { Booking } from "@/app/_types/booking"
import { fetchWithSession } from "@/app/_lib/fetch-with-session"
import { useQuery } from "@tanstack/react-query"

export function useBookings(start?: string, end?: string) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["bookings", start, end],
    queryFn: async ({ signal }): Promise<Booking[]> => {
      const params = new URLSearchParams()
      if (start && end) {
        params.set("inicio", start)
        params.set("fim", end)
      }
      const response = await fetchWithSession(`/api/bookings?${params}`, {
        cache: "no-store",
        signal,
      })
      if (!response.ok)
        throw new Error("Não foi possível carregar os agendamentos.")
      return response.json()
    },
    refetchInterval: 5_000,
    refetchOnMount: "always",
  })

  return {
    bookings: data ?? [],
    isLoading,
    hasError: isError,
    retry: () => void refetch(),
  }
}
