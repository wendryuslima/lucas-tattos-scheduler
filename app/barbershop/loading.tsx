import Header from "../_components/header"
import { Skeleton } from "../_components/ui/skeleton"

export default function Loading() {
  return (
    <>
      <Header />
      <main
        className="space-y-6 p-5"
        role="status"
        aria-label="Carregando estabelecimentos"
      >
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-3 w-48" />
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-3 rounded-lg border p-3">
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
