import { Button } from "./ui/button"
import { ServiceBookingTimesSkeleton } from "./skeletons/service-booking-times-skeleton"

interface ServiceBookingTimesProps {
  times: string[]
  selectedTime: string | undefined
  isLoading: boolean
  onSelect: (time: string) => void
}

const ServiceBookingTimes = ({
  times,
  selectedTime,
  isLoading,
  onSelect,
}: ServiceBookingTimesProps) => {
  return (
    <div className="mb-5 flex gap-3 overflow-x-auto border-b border-solid pb-5 [&::-webkit-scrollbar]:hidden">
      {isLoading ? (
        <ServiceBookingTimesSkeleton />
      ) : times.length > 0 ? (
        times.map((time) => (
          <Button
            key={time}
            className="h-10 w-[72px] shrink-0 rounded-md"
            onClick={() => onSelect(time)}
            variant={selectedTime === time ? "default" : "outline"}
          >
            {time}
          </Button>
        ))
      ) : (
        <p className="text-xs">Não há horários disponíveis</p>
      )}
    </div>
  )
}

export default ServiceBookingTimes
