"use client"

import { AdminBreadcrumb } from "@/app/_components/admin-breadcrumb"
import { AppSidebar } from "@/app/_components/app-sidebar"
import { AdminPageSkeleton } from "@/app/_components/skeletons/admin-shell-skeleton"
import { authClient } from "@/app/_lib/auth-client"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import type { ReactNode } from "react"
import { redirect } from "next/navigation"

export function AdminShell({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) return <AdminPageSkeleton />
  if (!session) redirect("/auth")

  return (
    <SidebarProvider>
      <AppSidebar user={session.user} />
      <SidebarInset className="min-w-0">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-5 md:px-8">
          <SidebarTrigger
            aria-label="Abrir ou fechar navegação"
            className="text-text-secondary size-9"
          />
          <AdminBreadcrumb />
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
