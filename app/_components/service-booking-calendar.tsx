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
    <div className="p-5">
      <div className="md:calendar-container px-4 md:w-full">
        <Calendar
          mode="single"
          selected={selectedDay}
          fromDate={new Date()}
          onSelect={onSelect}
          styles={{
            head_cell: { textTransform: "capitalize" },
            cell: {
              width: "auto",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            },
            button: { width: "100%", height: "auto", padding: "10px" },
            nav_button_previous: { width: "32px", height: "32px" },
            nav_button_next: { width: "32px", height: "32px" },
            caption: { textTransform: "capitalize" },
          }}
          locale={ptBR}
          className="md:grid md:w-full md:grid-cols-7 md:gap-3 md:text-center"
        />
      </div>
    </div>
  )
}

export default ServiceBookingCalendar
