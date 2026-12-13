import {
  dateMask,
  studioTimezone,
  toCalendarDate,
} from "@/app/_lib/calendar-date"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import dayjs from "dayjs"
import { CalendarDays, X } from "lucide-react"
import { useState } from "react"
import { ptBR } from "react-day-picker/locale"

type Props = {
  date?: string
  disabled: boolean
  onChange: (key: "data", value?: string) => void
}

export function BookingFilters({ date, disabled, onChange }: Props) {
  const [calendarOpen, setCalendarOpen] = useState(false)

  const selected = date ? toCalendarDate(date) : undefined
  const today = toCalendarDate(dayjs().tz(studioTimezone).format(dateMask))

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
    </div>
  )
}
