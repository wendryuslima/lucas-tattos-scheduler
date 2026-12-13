import { expect, test } from "bun:test"
import { QueryClient, QueryObserver } from "@tanstack/react-query"
import { watchBookingChanges } from "../app/_lib/booking-events"

class Events {
  listeners = new Map()
  on(event, listener) {
    if (typeof event === "function") [event, listener] = ["*", event]
    if (!this.listeners.has(event)) this.listeners.set(event, new Set())
    this.listeners.get(event).add(listener)
  }
  off(event, listener) {
    if (typeof event === "function") [event, listener] = ["*", event]
    this.listeners.get(event)?.delete(listener)
  }
  emit(event) {
    for (const listener of this.listeners.get("*") ?? []) listener()
    for (const listener of this.listeners.get(event) ?? []) listener()
  }
}

function setup() {
  const connection = new Events()
  connection.state = "connected"
  const channel = new Events()
  channel.state = "attached"
  channel.subscribe = async (event, listener) =>
    channel.on(`message:${event}`, listener)
  channel.unsubscribe = (event, listener) =>
    channel.off(`message:${event}`, listener)
  const client = { connection, channels: { get: () => channel } }
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const queries = [
    ["bookings", "day"],
    ["bookings", "month"],
    ["overview"],
    ["unrelated"],
  ]
  const counts = [0, 0, 0, 0]
  const unobserve = queries.map((queryKey, index) => {
    queryClient.setQueryData(queryKey, "old")
    const observer = new QueryObserver(queryClient, {
      queryKey,
      staleTime: Infinity,
      queryFn: async () => {
        counts[index]++
        return "updated"
      },
    })
    return observer.subscribe(() => {})
  })
  queryClient.setQueryData(["bookings", "inactive"], "old")
  const statuses = []
  const stop = watchBookingChanges(client, queryClient, (status) =>
    statuses.push(status),
  )
  return {
    channel,
    connection,
    queryClient,
    queries,
    counts,
    statuses,
    stop,
    cleanup: () => {
      stop()
      unobserve.forEach((fn) => fn())
      queryClient.clear()
    },
  }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 150))

test("a remote booking event refreshes active views and marks inactive date ranges stale", async () => {
  const state = setup()
  try {
    state.channel.emit("message:changed")
    state.channel.emit("message:changed")
    await flush()
    expect(state.counts).toEqual([1, 1, 1, 0])
    expect(
      state.queryClient.getQueryState(["bookings", "inactive"]).isInvalidated,
    ).toBe(true)
    expect(state.queryClient.getQueryData(["overview"])).toBe("updated")
    await flush()
    expect(state.counts).toEqual([1, 1, 1, 0])
  } finally {
    state.cleanup()
  }
})

test("attachment and reconnect recover missed events without polling", async () => {
  const state = setup()
  try {
    state.channel.emit("attached")
    await flush()
    expect(state.statuses.at(-1)).toBe("live")
    state.connection.state = "disconnected"
    state.connection.emit("disconnected")
    expect(state.statuses.at(-1)).toBe("unavailable")
    state.connection.state = "connected"
    state.connection.emit("connected")
    state.channel.emit("attached")
    await flush()
    expect(state.counts).toEqual([2, 2, 2, 0])
    state.channel.emit("update")
    await flush()
    expect(state.counts).toEqual([3, 3, 3, 0])
  } finally {
    state.cleanup()
  }
})

test("unmount cancels queued refreshes and detaches listeners", async () => {
  const state = setup()
  try {
    state.channel.emit("message:changed")
    state.statuses.length = 0
    state.stop()
    state.channel.emit("message:changed")
    state.connection.emit("connected")
    await flush()
    expect(state.counts).toEqual([0, 0, 0, 0])
    expect(state.statuses).toEqual([])
  } finally {
    state.cleanup()
  }
})
