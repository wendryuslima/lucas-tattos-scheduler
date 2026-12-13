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
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-80 w-full" />
    </div>
  )
}
