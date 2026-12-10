import Header from "../_components/header"
import { Skeleton } from "../_components/ui/skeleton"

export default function Loading() {
  return (
    <>
      <Header />
      <main
        className="space-y-4 p-5"
        role="status"
        aria-label="Carregando agendamentos"
      >
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-3 w-24" />
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-lg border p-5"
          >
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-10 w-24" />
          </div>
        ))}
      </main>
    </>
  )
}
