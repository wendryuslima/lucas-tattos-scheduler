export function maskCurrency(value: string) {
  const digits = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "")
  if (!digits) return ""

  const cents = digits.padStart(3, "0")
  const integer = cents.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  return `${integer},${cents.slice(-2)}`
}

export function unmaskCurrency(value: string) {
  return value.replace(/\./g, "").replace(",", ".")
}
