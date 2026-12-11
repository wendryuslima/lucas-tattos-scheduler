import { dateMask, toCalendarDate } from "@/app/_lib/calendar-date"
import type { CalendarView } from "@/app/_types/booking"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleGroup } from "@/components/ui/toggle-group"
import { ToggleGroupItem } from "@/components/ui/toggle-group-item"
import dayjs, { type Dayjs } from "dayjs"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

type Props = {
  view: CalendarView
  selected: Dayjs
  today: string
  navigate: (view: CalendarView, date: string) => void
}

export function CalendarControls({ view, selected, today, navigate }: Props) {
  const [calendarOpen, setCalendarOpen] = useState(false)
  const selectedDate = toCalendarDate(selected.format(dateMask))
  const unit = view === "mes" ? "month" : view === "semana" ? "week" : "day"
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <ToggleGroup
        type="single"
        value={view}
        onValueChange={(value) => {
          if (value === "mes" || value === "semana" || value === "dia")
            navigate(value, selected.format(dateMask))
        }}
        className="w-full rounded-md border border-border p-1 sm:w-auto"
        aria-label="Visualização do calendário"
      >
        <ToggleGroupItem className="flex-1 sm:flex-none" value="mes">
          Mês
        </ToggleGroupItem>
        <ToggleGroupItem className="flex-1 sm:flex-none" value="semana">
          Semana
        </ToggleGroupItem>
        <ToggleGroupItem className="flex-1 sm:flex-none" value="dia">
          Dia
        </ToggleGroupItem>
      </ToggleGroup>
      <div className="flex w-full items-center gap-2 sm:w-auto">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(view, today)}
        >
          Hoje
        </Button>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              aria-label={`Escolher data: ${selected.format("DD/MM/YYYY")}`}
              className="h-9 min-w-0 flex-1 sm:flex-none"
            >
              <CalendarDays aria-hidden="true" className="size-4" />
              {selected.format("DD/MM/YYYY")}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-auto max-w-[calc(100vw-2rem)] p-0"
          >
            <Calendar
              mode="single"
              required
              selected={selectedDate}
              defaultMonth={selectedDate}
              today={toCalendarDate(today)}
              autoFocus
              onSelect={(date) => {
                navigate(view, dayjs(date).format(dateMask))
                setCalendarOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
        <Button
          variant="outline"
          size="icon"
          aria-label="Período anterior"
          onClick={() =>
            navigate(view, selected.subtract(1, unit).format(dateMask))
          }
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Próximo período"
          onClick={() => navigate(view, selected.add(1, unit).format(dateMask))}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
