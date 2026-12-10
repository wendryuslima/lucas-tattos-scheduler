import { Skeleton } from "@/components/ui/skeleton"

export function AuthSkeleton() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-background px-6 py-16"
      role="status"
      aria-label="Carregando acesso"
    >
      <div className="w-full max-w-md">
        <div className="mb-10 flex flex-col items-center gap-3">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="space-y-4 rounded-lg border border-border bg-panel p-8 sm:p-10">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="mt-8 h-10 w-full" />
        </div>
      </div>
    </main>
  )
}
