import { bookingStatuses } from "@/app/_constants/booking-status"
import { dateMask, studioTimezone } from "@/app/_lib/calendar-date"
import type { Booking } from "@/app/_types/booking"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import dayjs from "dayjs"
import { CalendarDays, X } from "lucide-react"
import { useState } from "react"
import { ptBR } from "react-day-picker/locale"

type Props = {
  date?: string
  status?: Booking["status"]
  disabled: boolean
  onChange: (key: "data" | "status", value?: string) => void
}

export function BookingFilters({ date, status, disabled, onChange }: Props) {
  const [calendarOpen, setCalendarOpen] = useState(false)
  // Calendar uses local Date values; the URL stores a calendar day, not an instant.
  const selected = date ? new Date(`${date}T12:00:00`) : undefined
  const today = new Date(
    `${dayjs().tz(studioTimezone).format(dateMask)}T12:00:00`,
  )

  return (
    <div className="flex flex-col flex-wrap gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
      <div className="w-full space-y-2 sm:w-64">
        <label htmlFor="booking-date" className="text-text-secondary text-sm">
          Data do agendamento
        </label>
        <div className="flex items-center gap-2">
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                id="booking-date"
                variant="outline"
                disabled={disabled}
                className="min-w-0 flex-1 justify-start"
              >
                <CalendarDays aria-hidden="true" className="size-4" />
                {date ? dayjs(date).format("DD/MM/YYYY") : "Todas as datas"}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-auto max-w-[calc(100vw-2rem)] border-border p-0"
              aria-label="Selecionar data do agendamento"
            >
              <Calendar
                mode="single"
                locale={ptBR}
                selected={selected}
                defaultMonth={selected ?? today}
                today={today}
                autoFocus
                onSelect={(value) => {
                  onChange(
                    "data",
                    value ? dayjs(value).format(dateMask) : undefined,
                  )
                  setCalendarOpen(false)
                }}
              />
            </PopoverContent>
          </Popover>
          {date && (
            <Button
              variant="ghost"
              size="icon"
              disabled={disabled}
              aria-label="Remover filtro de data"
              onClick={() => onChange("data")}
            >
              <X aria-hidden="true" className="size-4" />
            </Button>
          )}
        </div>
      </div>
      <div className="w-full space-y-2 sm:w-56">
        <label htmlFor="booking-status" className="text-text-secondary text-sm">
          Status
        </label>
        <Select
          value={status ?? "all"}
          disabled={disabled}
          onValueChange={(value) =>
            onChange("status", value === "all" ? undefined : value)
          }
        >
          <SelectTrigger
            id="booking-status"
            className="h-10 w-full bg-panel data-[size=default]:h-10"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            <SelectItem value="all">Todos os status</SelectItem>
            {Object.entries(bookingStatuses).map(([value, { label }]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
