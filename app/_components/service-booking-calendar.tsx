import { ptBR } from "date-fns/locale"
import { Calendar } from "./ui/calendar"

interface ServiceBookingCalendarProps {
  selectedDay: Date | undefined
  onSelect: (date: Date | undefined) => void
}

const ServiceBookingCalendar = ({
  selectedDay,
  onSelect,
}: ServiceBookingCalendarProps) => {
  return (
    <div className="py-5">
      <Calendar
        mode="single"
        selected={selectedDay}
        fromDate={new Date()}
        onSelect={onSelect}
        classNames={{
          months: "w-full",
          month: "w-full space-y-4",
          caption_label: "text-sm font-medium capitalize",
          head_row: "grid grid-cols-7",
          head_cell:
            "text-center text-xs font-normal text-muted-foreground capitalize",
          row: "mt-2 grid grid-cols-7",
          cell: "relative min-w-0 p-0 text-center text-sm focus-within:z-20",
          day: "h-9 w-full rounded-md p-0 text-sm font-normal hover:bg-accent hover:text-accent-foreground",
        }}
        locale={ptBR}
        className="w-full p-0"
      />
    </div>
  )
}

export default ServiceBookingCalendar
