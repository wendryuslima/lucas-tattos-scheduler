import { dateMask, isValidDate } from "@/app/_lib/calendar-date"
import type { CalendarView } from "@/app/_types/booking"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup } from "@/components/ui/toggle-group"
import { ToggleGroupItem } from "@/components/ui/toggle-group-item"
import type { Dayjs } from "dayjs"
import { ChevronLeft, ChevronRight } from "lucide-react"

type Props = {
  view: CalendarView
  selected: Dayjs
  today: string
  navigate: (view: CalendarView, date: string) => void
}

export function CalendarControls({ view, selected, today, navigate }: Props) {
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
        <Input
          aria-label="Escolher data"
          type="date"
          value={selected.format(dateMask)}
          onChange={(event) => {
            if (isValidDate(event.target.value))
              navigate(view, event.target.value)
          }}
          className="h-9 w-0 min-w-0 flex-1 sm:w-auto sm:flex-none"
        />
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
