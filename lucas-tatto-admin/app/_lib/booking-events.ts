import type { Realtime } from "ably"
import type { QueryClient } from "@tanstack/react-query"

// Must match the publisher in the scheduling application.
export const bookingEventsChannel = "studio:bookings"
export type BookingConnectionStatus = "connecting" | "live" | "unavailable"

export function refreshBookingQueries(queryClient: QueryClient) {
  return queryClient.invalidateQueries({
    predicate: ({ queryKey }) =>
      queryKey[0] === "bookings" || queryKey[0] === "overview",
  })
}

export function watchBookingChanges(
  client: Realtime,
  queryClient: QueryClient,
  onStatus: (status: BookingConnectionStatus) => void,
) {
  const channel = client.channels.get(bookingEventsChannel)
  let disposed = false
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (disposed) return
    // Coalesce reconnect/attach events and bursts of changes, without polling.
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      void refreshBookingQueries(queryClient)
    }, 100)
  }

  const updateStatus = () => {
    if (disposed) return
    if (
      client.connection.state === "connected" &&
      channel.state === "attached"
    ) {
      onStatus("live")
    } else if (
      client.connection.state === "connecting" ||
      (client.connection.state === "connected" && channel.state === "attaching")
    ) {
      onStatus("connecting")
    } else {
      onStatus("unavailable")
    }
  }

  client.connection.on(updateStatus)
  client.connection.on("connected", refresh)
  channel.on(updateStatus)
  channel.on("attached", refresh)
  // Ably can emit update when continuity is lost without changing channel state.
  channel.on("update", refresh)
  void channel.subscribe("changed", refresh).catch(() => {
    if (!disposed) onStatus("unavailable")
  })

  return () => {
    disposed = true
    clearTimeout(refreshTimer)
    client.connection.off(updateStatus)
    client.connection.off("connected", refresh)
    channel.off(updateStatus)
    channel.off("attached", refresh)
    channel.off("update", refresh)
    channel.unsubscribe("changed", refresh)
  }
}
