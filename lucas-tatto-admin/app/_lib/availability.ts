export type AvailabilitySettings = {
  weekdays: number[]
  openingMinute: number
  closingMinute: number
  durationMinutes: number
  breakMinutes: number
}

export const defaultAvailability: AvailabilitySettings = {
  weekdays: [1, 2, 3, 4, 5, 6],
  openingMinute: 600,
  closingMinute: 1140,
  durationMinutes: 120,
  breakMinutes: 30,
}

export const durationOptions = [30, 60, 90, 120, 180, 240]
export const breakOptions = [0, 15, 30, 45, 60]

export const weekdays = [
  { value: 1, label: "Seg" },
  { value: 2, label: "Ter" },
  { value: 3, label: "Qua" },
  { value: 4, label: "Qui" },
  { value: 5, label: "Sex" },
  { value: 6, label: "Sáb" },
  { value: 7, label: "Dom" },
]

export function formatTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`
}

export function parseTime(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN
  const [hours, minutes] = value.split(":").map(Number)
  return hours * 60 + minutes
}

export function formatDuration(minutes: number) {
  if (minutes === 0) return "Sem intervalo"
  if (minutes < 60) return `${minutes} minutos`
  if (minutes === 60) return "1 hora"
  if (minutes % 60 === 0) return `${minutes / 60} horas`
  return `${Math.floor(minutes / 60)} hora e ${minutes % 60} minutos`
}

export function calculateTimes(settings: AvailabilitySettings) {
  const times: string[] = []
  const step = settings.durationMinutes + settings.breakMinutes
  if (step <= 0) return times

  for (
    let start = settings.openingMinute;
    start <= settings.closingMinute && start < 1440;
    start += step
  ) {
    times.push(formatTime(start))
  }

  return times
}

export function isAvailabilitySettings(
  value: unknown,
): value is AvailabilitySettings {
  if (typeof value !== "object" || value === null) return false
  const settings = value as Partial<AvailabilitySettings>

  return (
    Array.isArray(settings.weekdays) &&
    settings.weekdays.length >= 1 &&
    settings.weekdays.length <= 7 &&
    settings.weekdays.every(
      (day) => Number.isInteger(day) && day >= 1 && day <= 7,
    ) &&
    new Set(settings.weekdays).size === settings.weekdays.length &&
    Number.isInteger(settings.openingMinute) &&
    Number.isInteger(settings.closingMinute) &&
    settings.openingMinute! >= 0 &&
    settings.closingMinute! <= 1440 &&
    settings.openingMinute! < settings.closingMinute! &&
    durationOptions.includes(settings.durationMinutes!) &&
    breakOptions.includes(settings.breakMinutes!)
  )
}
