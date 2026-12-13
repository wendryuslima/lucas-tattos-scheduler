import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import timezone from "dayjs/plugin/timezone"
import { studioTimezone } from "./studio-timezone"

dayjs.extend(utc)
dayjs.extend(timezone)

export interface BookingInput {
  customerName: string
  customerPhone: string
  serviceName: string
  price: string
  currency: "BRL" | "EUR"
  dateKey: string
  time: string
  serviceId?: string
}

export function parseBookingInput(input: BookingInput) {
  if (!input || typeof input !== "object") {
    throw new Error("Preencha os dados do agendamento.")
  }

  const requiredText = (value: unknown, label: string, maxLength: number) => {
    if (
      typeof value !== "string" ||
      !value.trim() ||
      value.trim().length > maxLength
    ) {
      throw new Error(`Preencha ${label} (até ${maxLength} caracteres).`)
    }
    return value.trim()
  }
  const customerName = requiredText(
    input.customerName,
    "o nome do cliente",
    120,
  )
  const customerPhone = requiredText(input.customerPhone, "o telefone", 40)
  const serviceName = requiredText(input.serviceName, "o serviço", 200)
  const phoneDigits = customerPhone.replace(/\D/g, "")
  if (
    !/^\+?[\d\s().-]+$/.test(customerPhone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    throw new Error("Informe um telefone válido, incluindo o código de área.")
  }
  const price =
    typeof input.price === "string" ? input.price.trim().replace(",", ".") : ""
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(price)) {
    throw new Error(
      "Informe um valor entre 0 e 99.999.999,99, com até duas casas decimais.",
    )
  }
  if (input.currency !== "BRL" && input.currency !== "EUR") {
    throw new Error("Selecione real ou euro.")
  }
  if (
    typeof input.dateKey !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(input.dateKey) ||
    input.dateKey.startsWith("0000") ||
    typeof input.time !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time)
  ) {
    throw new Error("Informe uma data e um horário válidos.")
  }
  let date: Date
  try {
    const localDate = `${input.dateKey} ${input.time}`
    const parsed = dayjs.tz(localDate, studioTimezone)
    if (!parsed.isValid() || parsed.format("YYYY-MM-DD HH:mm") !== localDate) {
      throw new Error("Invalid date")
    }
    date = parsed.toDate()
  } catch {
    throw new Error("Informe uma data e um horário válidos.")
  }
  if (
    input.serviceId !== undefined &&
    (typeof input.serviceId !== "string" || !input.serviceId.trim())
  ) {
    throw new Error("Serviço inválido.")
  }

  return {
    customerName,
    customerPhone,
    serviceName,
    price,
    currency: input.currency,
    date,
    serviceId: input.serviceId,
  }
}
