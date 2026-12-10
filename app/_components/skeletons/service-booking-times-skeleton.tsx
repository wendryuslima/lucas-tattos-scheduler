import { Skeleton } from "../ui/skeleton"

export function ServiceBookingTimesSkeleton() {
  return (
    <div className="flex gap-3" role="status" aria-label="Carregando horarios">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-10 w-[72px] shrink-0" />
      ))}
    </div>
  )
}
