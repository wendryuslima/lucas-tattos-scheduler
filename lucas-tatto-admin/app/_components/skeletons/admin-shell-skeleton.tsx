import { Skeleton } from "@/components/ui/skeleton"

export function AdminShellSkeleton() {
  return (
    <div
      className="flex min-h-screen bg-background"
      role="status"
      aria-label="Carregando painel"
    >
      <aside className="hidden w-64 shrink-0 space-y-6 border-r border-border p-5 md:block">
        <Skeleton className="h-8 w-36" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </aside>
      <main className="flex-1">
        <div className="flex h-16 items-center border-b border-border px-8">
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="space-y-4 px-6 py-10 md:px-12 md:py-14">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
          <Skeleton className="mt-10 h-32 w-full" />
        </div>
      </main>
    </div>
  )
}
