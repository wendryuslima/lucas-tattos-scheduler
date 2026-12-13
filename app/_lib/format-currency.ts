export function formatCurrency(value: number, currency: "BRL" | "EUR" = "BRL") {
  return Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(value)
}
