import Header from "@/app/_components/header"
import { Skeleton } from "@/app/_components/ui/skeleton"

export default function Loading() {
  return (
    <>
      <Header />
      <main
        className="flex flex-col gap-4 p-4 md:flex-row"
        role="status"
        aria-label="Carregando estabelecimento"
      >
        <div className="w-full space-y-4 md:w-7/12">
          <Skeleton className="h-[250px] w-full md:h-[400px]" />
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="w-full space-y-4 md:w-5/12">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      </main>
    </>
  )
}
