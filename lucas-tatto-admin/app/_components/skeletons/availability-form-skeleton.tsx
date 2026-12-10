import { Skeleton } from "@/components/ui/skeleton"

export function AvailabilityFormSkeleton() {
  return (
    <div
      className="mt-10 max-w-5xl"
      role="status"
      aria-label="Carregando disponibilidade"
    >
      <div className="grid gap-8 border-y border-border py-8 md:grid-cols-[190px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)]">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="space-y-5">
          <div className="space-y-2.5">
            <Skeleton className="h-3 w-32" />
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {Array.from({ length: 7 }, (_, i) => (
                <Skeleton key={i} className="h-[38px]" />
              ))}
            </div>
          </div>
          {Array.from({ length: 2 }, (_, row) => (
            <div key={row} className="grid gap-5 sm:grid-cols-2 sm:gap-4">
              {Array.from({ length: 2 }, (_, col) => (
                <div key={col} className="space-y-2">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-5 border-b border-border py-7 md:grid-cols-[190px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)]">
        <div className="space-y-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[34px] w-14" />
          ))}
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <Skeleton className="h-9 w-36" />
      </div>
    </div>
  )
}
