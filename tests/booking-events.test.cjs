const assert = require("node:assert/strict")
const { test, beforeEach, afterEach, mock } = require("node:test")
const Module = require("node:module")
require("ts-node").register({
  compilerOptions: { module: "CommonJS", moduleResolution: "node" },
})

const calls = []
let failWrite = false
let failPublish = false
let session = { user: { id: "test-user" } }
const originalKey = process.env.ABLY_API_KEY
const originalLoad = Module._load
const fakeDb = {
  booking: {
    create: async () => {
      calls.push("save")
      if (failWrite) throw Error("write failed")
    },
    updateMany: async () => {
      calls.push("cancel")
      return { count: failWrite ? 0 : 1 }
    },
  },
}
const FakeRest = class {
  channels = {
    get: (channel) => ({
      publish: async (event, data) => {
        calls.push({ channel, event, data })
        if (failPublish) throw Error("provider unavailable")
      },
    }),
  }
}
Module._load = function (id, parent, isMain) {
  if (id === "ably") return { Rest: FakeRest }
  if (id === "next-auth") return { getServerSession: async () => session }
  if (id === "next/cache") return { revalidatePath: () => {} }
  if (id.endsWith("/_lib/auth")) return { authOptions: {} }
  if (id.endsWith("/_lib/prisma")) return { db: fakeDb }
  if (id === "@/app/_lib/booking-input")
    return { parseBookingInput: (input) => input }
  if (id === "@/app/_lib/booking-events")
    return originalLoad.call(
      this,
      "../app/_lib/booking-events.ts",
      module,
      isMain,
    )
  return originalLoad.call(this, id, parent, isMain)
}
const { publishBookingChanged } = require("../app/_lib/booking-events.ts")
const { createBooking } = require("../app/_actions/create-booking.ts")
const { default: deleteBooking } = require("../app/_actions/delete-booking.ts")
Module._load = originalLoad

beforeEach(() => {
  calls.length = 0
  failWrite = false
  failPublish = false
  session = { user: { id: "test-user" } }
  process.env.ABLY_API_KEY = "test.key:test-secret"
  mock.method(console, "warn", () => {})
})
afterEach(() => {
  mock.restoreAll()
  if (originalKey === undefined) delete process.env.ABLY_API_KEY
  else process.env.ABLY_API_KEY = originalKey
})

test("publishes only after creating a booking, without customer data", async () => {
  await createBooking({ customerName: "Private", customerPhone: "Private" })
  assert.deepEqual(calls, [
    "save",
    { channel: "studio:bookings", event: "changed", data: null },
  ])
})
test("does not publish when the database write fails", async () => {
  failWrite = true
  await assert.rejects(createBooking({}))
  assert.deepEqual(calls, ["save"])
})
test("notification failure does not turn a committed booking into an error", async () => {
  failPublish = true
  await assert.doesNotReject(createBooking({}))
  assert.equal(calls[0], "save")
})
test("cancellation also publishes, but only when a booking was changed", async () => {
  await deleteBooking("booking")
  assert.deepEqual(calls, [
    "cancel",
    { channel: "studio:bookings", event: "changed", data: null },
  ])
  calls.length = 0
  failWrite = true
  await assert.rejects(deleteBooking("booking"))
  assert.deepEqual(calls, ["cancel"])
})
test("unauthenticated mutations never write or publish", async () => {
  session = null
  await assert.rejects(createBooking({}))
  await assert.rejects(deleteBooking("booking"))
  assert.deepEqual(calls, [])
})
test("missing configuration skips publishing without external requests", async () => {
  delete process.env.ABLY_API_KEY
  assert.equal(await publishBookingChanged(), false)
  assert.deepEqual(calls, [])
})
