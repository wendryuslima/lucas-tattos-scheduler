import { beforeEach, expect, mock, test } from "bun:test"

// No real sessions or database access: exercise the route's public contract.
const getSession = mock(async () => ({ user: { id: "admin-test" } }))
const query = mock(async () => ({ rows: [] }))
mock.module("@/app/_lib/auth", () => ({
  auth: { api: { getSession } },
  pool: { query },
}))
mock.module("next/headers", () => ({ headers: async () => new Headers() }))
const { GET } = await import("../app/api/bookings/route")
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

test("preserves the unfiltered response and chronological ordering", async () => {
  const rows = [
    {
      id: "booking",
      customerEmail: "cliente@example.test",
      status: "CONFIRMED",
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
    "2026-12-10T03:00:00.000Z",
    "2026-12-11T03:00:00.000Z",
  ])
})

for (const status of ["CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]) {
  test(`filters ${status} without requiring a date`, async () => {
    expect((await request(`?status=${status}`)).status).toBe(200)
    expect(query.mock.calls[0][0]).toContain('WHERE b."status" = $1')
    expect(query.mock.calls[0][1]).toEqual([status])
  })
}

test("combines the date and status using bound SQL parameters", async () => {
  expect(
    (await request("?inicio=2026-12-31&fim=2027-01-01&status=CANCELLED"))
      .status,
  ).toBe(200)
  expect(query.mock.calls[0][0]).toContain('AND b."status" = $3')
  expect(query.mock.calls[0][1]).toEqual([
    "2026-12-31T03:00:00.000Z",
    "2027-01-01T03:00:00.000Z",
    "CANCELLED",
  ])
})

for (const params of [
  "?status=PENDING",
  "?status=",
  "?status=toString",
  "?status=CONFIRMED%27%20OR%201%3D1--",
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
  expect(await (await request("?status=NO_SHOW")).json()).toEqual([])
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
