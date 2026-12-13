export type PhoneCountry = "BR" | "ES"

export const phoneCountries = {
  BR: {
    name: "Brasil",
    dialCode: "+55",
    placeholder: "(11) 99999-9999",
    pattern: "\\([0-9]{2}\\) [0-9]{4,5}-[0-9]{4}",
    maxDigits: 11,
  },
  ES: {
    name: "Espanha",
    dialCode: "+34",
    placeholder: "612 345 678",
    pattern: "[0-9]{3} [0-9]{3} [0-9]{3}",
    maxDigits: 9,
  },
} as const

export function maskPhone(value: string, country: PhoneCountry) {
  const { dialCode, maxDigits } = phoneCountries[country]
  let nationalNumber = value.trim()
  for (const prefix of [dialCode, `00${dialCode.slice(1)}`]) {
    if (nationalNumber.startsWith(prefix)) {
      nationalNumber = nationalNumber.slice(prefix.length)
      break
    }
  }
  const digits = nationalNumber.replace(/\D/g, "").slice(0, maxDigits)
  if (!digits) return ""

  if (country === "ES") {
    return digits.match(/.{1,3}/g)!.join(" ")
  }

  if (digits.length <= 2) return `(${digits}`
  const areaCode = digits.slice(0, 2)
  const number = digits.slice(2)
  const splitAt = number.length > 8 ? 5 : 4
  const subscriber =
    number.length > splitAt
      ? `${number.slice(0, splitAt)}-${number.slice(splitAt)}`
      : number
  return `(${areaCode}) ${subscriber}`
}

export function formatInternationalPhone(value: string, country: PhoneCountry) {
  const phone = maskPhone(value, country)
  return phone ? `${phoneCountries[country].dialCode} ${phone}` : ""
}
