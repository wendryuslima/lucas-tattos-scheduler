import type { Overview } from "@/app/_types/overview"
import { fetchWithSession } from "@/app/_lib/fetch-with-session"
import { useEffect, useState } from "react"

export function useOverview() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{
    attempt: number
    data: Overview | null
  } | null>(null)
  const isLoading = !result || result.attempt !== attempt

  useEffect(() => {
    const controller = new AbortController()
    async function loadOverview() {
      try {
        const response = await fetchWithSession("/api/overview", {
          cache: "no-store",
          signal: controller.signal,
        })
        if (!response.ok) throw new Error()
        const data: Overview = await response.json()
        if (!controller.signal.aborted) setResult({ attempt, data })
      } catch {
        if (!controller.signal.aborted) setResult({ attempt, data: null })
      }
    }
    loadOverview()
    return () => controller.abort()
  }, [attempt])

  return {
    data: isLoading ? null : result.data,
    isLoading,
    retry: () => setAttempt((value) => value + 1),
  }
}
