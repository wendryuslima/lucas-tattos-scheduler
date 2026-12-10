import assert from "node:assert/strict"
import { test } from "node:test"
import dayjs from "dayjs"
import { getOverviewRange } from "../app/_lib/overview-date"

test("overview uses the studio day before UTC month and year boundaries", () => {
  assert.deepEqual(getOverviewRange(dayjs("2027-01-01T02:59:59.999Z")), {
    today: "2026-12-31",
    monthStart: "2026-12-01T03:00:00.000Z",
    monthEnd: "2027-01-01T03:00:00.000Z",
    dayStart: "2026-12-31T03:00:00.000Z",
    dayEnd: "2027-01-01T03:00:00.000Z",
  })
  assert.deepEqual(getOverviewRange(dayjs("2027-01-01T03:00:00.000Z")), {
    today: "2027-01-01",
    monthStart: "2027-01-01T03:00:00.000Z",
    monthEnd: "2027-02-01T03:00:00.000Z",
    dayStart: "2027-01-01T03:00:00.000Z",
    dayEnd: "2027-01-02T03:00:00.000Z",
  })
})

test("overview handles leap years and the last day of February", () => {
  const range = getOverviewRange(dayjs("2028-02-29T12:00:00Z"))
  assert.equal(range.monthStart, "2028-02-01T03:00:00.000Z")
  assert.equal(range.monthEnd, "2028-03-01T03:00:00.000Z")
  assert.equal(range.dayEnd, "2028-03-01T03:00:00.000Z")
})
