"use client"

import type { Overview } from "@/app/_types/overview"
import { fetchWithSession } from "@/app/_lib/fetch-with-session"
import { useQuery } from "@tanstack/react-query"

export function useOverview() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["overview"],
    queryFn: async ({ signal }): Promise<Overview> => {
      const response = await fetchWithSession("/api/overview", {
        cache: "no-store",
        signal,
      })
      if (!response.ok) throw new Error("Não foi possível carregar o resumo.")
      return response.json()
    },
    refetchOnMount: "always",
  })

  return {
    data: data ?? null,
    isLoading,
    retry: () => void refetch(),
  }
}
