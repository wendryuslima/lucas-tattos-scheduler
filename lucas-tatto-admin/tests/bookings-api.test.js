import { afterEach, beforeEach, expect, mock, test } from "bun:test"

// No real sessions or database access: exercise the route's public contract.
const getSession = mock(async () => ({ user: { id: "admin-test" } }))
const query = mock(async () => ({ rows: [] }))
mock.module("@/app/_lib/auth", () => ({
  auth: { api: { getSession } },
  pool: { query },
}))
mock.module("next/headers", () => ({ headers: async () => new Headers() }))
const { GET } = await import("../app/api/bookings/route")
const { POST: realtimeToken } = await import("../app/api/realtime/token/route")
const originalAblyKey = process.env.ABLY_API_KEY
afterEach(() => {
  if (originalAblyKey === undefined) delete process.env.ABLY_API_KEY
  else process.env.ABLY_API_KEY = originalAblyKey
})
const request = (params = "") =>
  GET(new Request(`http://localhost/api/bookings${params}`))

beforeEach(() => {
  query.mockClear()
  query.mockImplementation(async () => ({ rows: [] }))
  getSession.mockImplementation(async () => ({ user: { id: "admin-test" } }))
})

test("rejects unauthenticated requests before querying", async () => {
  getSession.mockImplementation(async () => null)
  expect((await request()).status).toBe(401)
  expect(query).not.toHaveBeenCalled()
})

test("realtime tokens require a session", async () => {
  getSession.mockImplementation(async () => null)
  const response = await realtimeToken(
    new Request("http://localhost/api/realtime/token", { method: "POST" }),
  )
  expect(response.status).toBe(401)
  expect(response.headers.get("cache-control")).toContain("no-store")
})

test("realtime signing grants only subscribe access, ignoring requested capabilities", async () => {
  process.env.ABLY_API_KEY = "test.key:c2VjcmV0"
  const response = await realtimeToken(
    new Request("http://localhost/api/realtime/token", {
      method: "POST",
      headers: {
        origin: "http://localhost",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        clientId: "other-user",
        capability: { "*": ["publish"] },
      }),
    }),
  )
  expect(response.status).toBe(200)
  const token = await response.json()
  expect(token.clientId).toBe("admin-test")
  expect(JSON.parse(token.capability)).toEqual({
    "studio:bookings": ["subscribe"],
  })
  expect(token.ttl).toBe(3_600_000)
  expect(token.mac).toBeTruthy()
  expect(JSON.stringify(token)).not.toContain("c2VjcmV0")
  expect(query).not.toHaveBeenCalled()
})

test("realtime rejects cross-origin token requests", async () => {
  const response = await realtimeToken(
    new Request("http://localhost/api/realtime/token", {
      method: "POST",
      headers: { origin: "https://other.example" },
    }),
  )
  expect(response.status).toBe(403)
})

test("realtime returns a controlled failure when unconfigured", async () => {
  delete process.env.ABLY_API_KEY
  const response = await realtimeToken(
    new Request("http://localhost/api/realtime/token", { method: "POST" }),
  )
  expect(response.status).toBe(503)
  expect(response.headers.get("cache-control")).toContain("no-store")
})

test("preserves the unfiltered response and chronological ordering", async () => {
  const rows = [
    {
      id: "booking",
      customerEmail: "cliente@example.test",
    },
  ]
  query.mockImplementation(async () => ({ rows }))
  const response = await request()
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual(rows)
  expect(query.mock.calls[0][0]).not.toContain("WHERE")
  expect(query.mock.calls[0][0]).toContain('ORDER BY b."date" ASC, b."id" ASC')
  expect(query.mock.calls[0][1]).toEqual([])
})

test("preserves the calendar range and studio timezone boundaries", async () => {
  const response = await request("?inicio=2026-12-10&fim=2026-12-11")
  expect(response.status).toBe(200)
  const [sql, values] = query.mock.calls[0]
  expect(sql).toContain('b."date" >= ($1::timestamptz')
  expect(sql).toContain('b."date" < ($2::timestamptz')
  expect(sql).not.toContain('b."status" =')
  expect(values).toEqual([
    "2026-12-09T23:00:00.000Z",
    "2026-12-10T23:00:00.000Z",
  ])
})

for (const [start, end, expected] of [
  [
    "2026-07-15",
    "2026-07-16",
    ["2026-07-14T22:00:00.000Z", "2026-07-15T22:00:00.000Z"],
  ],
  [
    "2026-03-29",
    "2026-03-30",
    ["2026-03-28T23:00:00.000Z", "2026-03-29T22:00:00.000Z"],
  ],
  [
    "2026-10-25",
    "2026-10-26",
    ["2026-10-24T22:00:00.000Z", "2026-10-25T23:00:00.000Z"],
  ],
]) {
  test(`uses Barcelona calendar boundaries for ${start}`, async () => {
    const response = await request(`?inicio=${start}&fim=${end}`)
    expect(response.status).toBe(200)
    expect(query.mock.calls[0][1]).toEqual(expected)
  })
}

test("ignores obsolete status filters", async () => {
  expect((await request("?status=CANCELLED")).status).toBe(200)
  expect(query.mock.calls[0][0]).not.toContain('b."status"')
  expect(query.mock.calls[0][1]).toEqual([])
})

for (const params of [
  "?inicio=2026-12-10",
  "?fim=2026-12-11",
  "?inicio=2026-02-30&fim=2026-03-01",
  "?inicio=2026-12-10&fim=2026-12-10",
  "?inicio=2026-12-11&fim=2026-12-10",
  "?inicio=2026-01-01&fim=2026-02-13",
]) {
  test(`rejects invalid filters: ${params}`, async () => {
    expect((await request(params)).status).toBe(400)
    expect(query).not.toHaveBeenCalled()
  })
}

test("accepts the existing calendar's maximum 42-day interval", async () => {
  expect((await request("?inicio=2026-01-01&fim=2026-02-12")).status).toBe(200)
})

test("returns an empty array when no bookings match", async () => {
  expect(await (await request()).json()).toEqual([])
})

test("returns the existing error response if the database fails", async () => {
  query.mockImplementation(async () => {
    throw new Error("database failure")
  })
  const response = await request()
  expect(response.status).toBe(500)
  expect(await response.json()).toEqual({
    error: "Não foi possível carregar os agendamentos.",
  })
})
