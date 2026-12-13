const assert = require("node:assert/strict")
const { test } = require("node:test")
require("ts-node").register({
  compilerOptions: { module: "CommonJS", moduleResolution: "node" },
})
const {
  maskPhone,
  formatInternationalPhone,
  phoneCountries,
} = require("../app/_lib/phone-mask.ts")
const { parseBookingInput } = require("../app/_lib/booking-input.ts")

test("formats Brazilian mobile and landline numbers without removing DDD 55", () => {
  assert.equal(maskPhone("11999999999", "BR"), "(11) 99999-9999")
  assert.equal(maskPhone("1133334444", "BR"), "(11) 3333-4444")
  assert.equal(maskPhone("55999999999", "BR"), "(55) 99999-9999")
})

test("formats Spanish numbers and limits both countries to their national length", () => {
  assert.equal(maskPhone("612345678", "ES"), "612 345 678")
  assert.equal(maskPhone("61234567890", "ES"), "612 345 678")
  assert.equal(maskPhone("11999999999123", "BR"), "(11) 99999-9999")
})

test("pasting international numbers does not duplicate the country code", () => {
  for (const [country, value, expected] of [
    ["BR", "+55 (11) 99999-9999", "+55 (11) 99999-9999"],
    ["BR", "0055 11 99999-9999", "+55 (11) 99999-9999"],
    ["ES", "+34 612 345 678", "+34 612 345 678"],
    ["ES", "0034 612 345 678", "+34 612 345 678"],
  ]) {
    assert.equal(formatInternationalPhone(value, country), expected)
    const masked = maskPhone(value, country)
    assert.equal(maskPhone(masked, country), masked)
  }
})

test("supports partial typing, deletion, and clearing the required field", () => {
  for (const [country, value, expected] of [
    ["BR", "1", "(1"],
    ["BR", "11", "(11"],
    ["BR", "119", "(11) 9"],
    ["ES", "6123", "612 3"],
    ["ES", "612", "612"],
  ]) {
    assert.equal(maskPhone(value, country), expected)
  }
  for (const country of ["BR", "ES"]) {
    for (const empty of ["", "abc", "() -"]) {
      assert.equal(maskPhone(empty, country), "")
      assert.equal(formatInternationalPhone(empty, country), "")
    }
    assert.equal(maskPhone(phoneCountries[country].dialCode, country), "")
    const pattern = new RegExp(`^(?:${phoneCountries[country].pattern})$`)
    assert.equal(pattern.test(maskPhone("1234567", country)), false)
    assert.equal(pattern.test(phoneCountries[country].placeholder), true)
  }
})

test("booking submission preserves the selected international code and all digits", () => {
  for (const [country, national, expected] of [
    ["BR", "11999999999", "5511999999999"],
    ["BR", "1133334444", "551133334444"],
    ["ES", "612345678", "34612345678"],
  ]) {
    const booking = parseBookingInput({
      customerName: "Cliente teste",
      customerPhone: formatInternationalPhone(national, country),
      serviceName: "Tatuagem",
      price: "100",
      currency: "EUR",
      dateKey: "2030-01-06",
      time: "12:00",
    })
    assert.equal(booking.customerPhone.replace(/\D/g, ""), expected)
  }
})
