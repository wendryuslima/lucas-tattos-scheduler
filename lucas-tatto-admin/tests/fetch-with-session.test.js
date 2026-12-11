import { afterEach, expect, mock, test } from "bun:test"
import { fetchWithSession } from "../app/_lib/fetch-with-session"

const originalFetch = globalThis.fetch
const originalWindow = globalThis.window

afterEach(() => {
  globalThis.fetch = originalFetch
  if (originalWindow === undefined) delete globalThis.window
  else globalThis.window = originalWindow
})

test("an expired server session redirects even if the client still has cached data", async () => {
  const replace = mock(() => {})
  globalThis.window = { location: { replace } }
  globalThis.fetch = mock(async () => new Response(null, { status: 401 }))

  await expect(fetchWithSession("/api/overview")).rejects.toThrow(
    "Sessão encerrada.",
  )
  expect(replace).toHaveBeenCalledWith("/auth")
})

test("normal responses and database failures do not sign the user out", async () => {
  const replace = mock(() => {})
  globalThis.window = { location: { replace } }

  for (const status of [200, 403, 500]) {
    const response = new Response(null, { status })
    globalThis.fetch = mock(async () => response)
    expect(await fetchWithSession("/api/bookings")).toBe(response)
  }
  expect(replace).not.toHaveBeenCalled()
})

test("forwards cancellation and cache options without redirecting on a network error", async () => {
  const replace = mock(() => {})
  globalThis.window = { location: { replace } }
  const options = { signal: new AbortController().signal, cache: "no-store" }
  const error = new DOMException("Aborted", "AbortError")
  const fetch = mock(async () => {
    throw error
  })
  globalThis.fetch = fetch

  await expect(fetchWithSession("/api/bookings", options)).rejects.toThrow(
    "Aborted",
  )
  expect(fetch).toHaveBeenCalledWith("/api/bookings", options)
  expect(replace).not.toHaveBeenCalled()
})
