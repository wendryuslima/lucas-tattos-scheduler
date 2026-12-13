import assert from "node:assert/strict"
import { test } from "node:test"
import dayjs from "dayjs"
import { getOverviewRange } from "../app/_lib/overview-date"

test("overview uses Barcelona midnight at month and year boundaries", () => {
  assert.deepEqual(getOverviewRange(dayjs("2026-12-31T22:59:59.999Z")), {
    today: "2026-12-31",
    monthStart: "2026-11-30T23:00:00.000Z",
    monthEnd: "2026-12-31T23:00:00.000Z",
    dayStart: "2026-12-30T23:00:00.000Z",
    dayEnd: "2026-12-31T23:00:00.000Z",
  })
  assert.deepEqual(getOverviewRange(dayjs("2026-12-31T23:00:00.000Z")), {
    today: "2027-01-01",
    monthStart: "2026-12-31T23:00:00.000Z",
    monthEnd: "2027-01-31T23:00:00.000Z",
    dayStart: "2026-12-31T23:00:00.000Z",
    dayEnd: "2027-01-01T23:00:00.000Z",
  })
})

test("overview handles leap years and the last day of February", () => {
  const range = getOverviewRange(dayjs("2028-02-29T12:00:00Z"))
  assert.equal(range.monthStart, "2028-01-31T23:00:00.000Z")
  assert.equal(range.monthEnd, "2028-02-29T23:00:00.000Z")
  assert.equal(range.dayEnd, "2028-02-29T23:00:00.000Z")
})

test("overview respects the 23-hour day when summer time starts", () => {
  assert.deepEqual(getOverviewRange(dayjs("2026-03-29T12:00:00Z")), {
    today: "2026-03-29",
    monthStart: "2026-02-28T23:00:00.000Z",
    monthEnd: "2026-03-31T22:00:00.000Z",
    dayStart: "2026-03-28T23:00:00.000Z",
    dayEnd: "2026-03-29T22:00:00.000Z",
  })
})

test("overview respects the 25-hour day when summer time ends", () => {
  assert.deepEqual(getOverviewRange(dayjs("2026-10-25T12:00:00Z")), {
    today: "2026-10-25",
    monthStart: "2026-09-30T22:00:00.000Z",
    monthEnd: "2026-10-31T23:00:00.000Z",
    dayStart: "2026-10-24T22:00:00.000Z",
    dayEnd: "2026-10-25T23:00:00.000Z",
  })
})
