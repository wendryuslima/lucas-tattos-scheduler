import { Skeleton } from "@/components/ui/skeleton"

export function OverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando visão geral"
      className="mt-8 space-y-6"
    >
      <span className="sr-only">Carregando indicadores e agenda...</span>
      <Skeleton className="h-5 w-60 max-w-full" />
      <div className="grid grid-cols-2 gap-px">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
      <Skeleton className="h-80 w-full" />
    </div>
  )
}
