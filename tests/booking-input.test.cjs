const assert = require("node:assert/strict")
const { test } = require("node:test")
require("ts-node").register({
  compilerOptions: { module: "CommonJS", moduleResolution: "node" },
})
const { parseBookingInput } = require("../app/_lib/booking-input.ts")
const { maskCurrency, unmaskCurrency } = require("../app/_lib/currency-mask.ts")

const input = {
  customerName: "  Cliente teste  ",
  customerPhone: "+351 912 345 678",
  serviceName: "Fechamento de braço",
  price: "1250,50",
  currency: "EUR",
  dateKey: "2030-01-06",
  time: "23:17",
}

test("accepts an arbitrary Sunday time and stores the studio date in UTC", () => {
  const booking = parseBookingInput(input)
  assert.equal(booking.date.toISOString(), "2030-01-07T02:17:00.000Z")
  assert.equal(booking.customerName, "Cliente teste")
  assert.equal(booking.customerPhone, input.customerPhone)
  assert.equal(booking.serviceName, input.serviceName)
  assert.equal(booking.price, "1250.50")
  assert.equal(booking.currency, "EUR")
})

test("accepts past dates, leap days, zero prices, and BRL", () => {
  const booking = parseBookingInput({
    ...input,
    dateKey: "2024-02-29",
    time: "00:00",
    price: "0",
    currency: "BRL",
  })
  assert.equal(booking.date.toISOString(), "2024-02-29T03:00:00.000Z")
  assert.equal(booking.price, "0")
  assert.equal(booking.currency, "BRL")
})

for (const invalid of [
  { customerName: " " },
  { customerName: "a".repeat(121) },
  { customerPhone: "abc1234567" },
  { customerPhone: "123" },
  { customerPhone: "1".repeat(16) },
  { serviceName: "" },
  { price: "" },
  { price: "-1" },
  { price: "1.001" },
  { price: "1e3" },
  { price: "100000000" },
  { price: "NaN" },
  { price: 15 },
  { currency: "USD" },
  { dateKey: "2026-02-29" },
  { dateKey: "2030-02-30" },
  { dateKey: "2030-13-01" },
  { dateKey: "0000-01-01" },
  { time: "24:00" },
  { time: "10:60" },
  { time: "8:00" },
  { time: null },
]) {
  test(`rejects invalid input ${JSON.stringify(invalid)}`, () => {
    assert.throws(() => parseBookingInput({ ...input, ...invalid }))
  })
}

test("rejects a missing payload", () => {
  assert.throws(() => parseBookingInput(null))
})

test("currency mask formats cents and thousands without changing the saved amount", () => {
  for (const [typed, displayed, saved] of [
    ["1", "0,01", "0.01"],
    ["123456", "1.234,56", "1234.56"],
    ["1.234,56", "1.234,56", "1234.56"],
    ["0", "0,00", "0.00"],
    ["000123", "1,23", "1.23"],
    ["9999999999", "99.999.999,99", "99999999.99"],
  ]) {
    assert.equal(maskCurrency(typed), displayed)
    for (const currency of ["BRL", "EUR"]) {
      assert.equal(
        parseBookingInput({
          ...input,
          currency,
          price: unmaskCurrency(displayed),
        }).price,
        saved,
      )
    }
  }
})

test("clearing the masked input keeps the price required", () => {
  assert.equal(maskCurrency(""), "")
  assert.equal(unmaskCurrency(""), "")
  assert.throws(() =>
    parseBookingInput({ ...input, price: unmaskCurrency("") }),
  )
})
