"use client"

import { Realtime } from "ably"
import { useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { authClient } from "@/app/_lib/auth-client"
import {
  refreshBookingQueries,
  watchBookingChanges,
  type BookingConnectionStatus,
} from "@/app/_lib/booking-events"
import { Button } from "@/components/ui/button"

export function BookingLiveUpdates({ enabled }: { enabled: boolean }) {
  const queryClient = useQueryClient()
  const { data: session } = authClient.useSession()
  const userId = session?.user.id
  const [status, setStatus] = useState<BookingConnectionStatus>(
    enabled ? "connecting" : "unavailable",
  )
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (!enabled || !userId) return
    // Browser-only connection; the API key never enters the client bundle.
    const client = new Realtime({
      authUrl: "/api/realtime/token",
      authMethod: "POST",
      autoConnect: false,
    })
    const stopWatching = watchBookingChanges(client, queryClient, setStatus)
    client.connect()
    return () => {
      stopWatching()
      client.close()
    }
  }, [enabled, userId, queryClient])

  async function refresh() {
    setRefreshing(true)
    try {
      await refreshBookingQueries(queryClient)
    } finally {
      setRefreshing(false)
    }
  }

  if (!userId) return null

  const label =
    status === "live"
      ? "Ao vivo"
      : status === "connecting"
        ? "Conectando…"
        : "Atualização ao vivo indisponível"

  return (
    <div className="ml-auto flex items-center gap-2">
      <span role="status" className="text-text-secondary text-xs" title={label}>
        <span
          aria-hidden="true"
          className={status === "live" ? "text-green-600" : "text-amber-600"}
        >
          ●
        </span>
        <span className="ml-1 hidden lg:inline">{label}</span>
        <span className="sr-only lg:hidden">{label}</span>
      </span>
      <Button variant="ghost" size="sm" onClick={refresh} disabled={refreshing}>
        {refreshing ? "Atualizando…" : "Atualizar"}
      </Button>
    </div>
  )
}
