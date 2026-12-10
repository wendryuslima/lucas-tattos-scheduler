import { Skeleton } from "@/components/ui/skeleton"
import { Sidebar, SidebarContent } from "@/components/ui/sidebar"

export function AdminSidebarSkeleton() {
  return (
    <Sidebar aria-label="Carregando navegação">
      <SidebarContent className="space-y-6 p-5" aria-busy="true">
        <Skeleton className="h-8 w-36" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </SidebarContent>
    </Sidebar>
  )
}

export function AdminPageSkeleton() {
  return (
    <div
      className="w-full flex-1 space-y-4 px-6 py-10 md:px-12 md:py-14"
      role="status"
      aria-label="Carregando painel"
    >
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-80 max-w-full" />
      <Skeleton className="mt-10 h-32 w-full" />
    </div>
  )
}
