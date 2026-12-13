"use client"

import { AdminBreadcrumb } from "@/app/_components/admin-breadcrumb"
import { BookingLiveUpdates } from "@/app/_components/booking-live-updates"
import { AppSidebar } from "@/app/_components/app-sidebar"
import { AdminSidebarSkeleton } from "@/app/_components/skeletons/admin-shell-skeleton"
import { authClient } from "@/app/_lib/auth-client"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import type { ReactNode } from "react"
import { redirect } from "next/navigation"

function AuthenticatedSidebar() {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) return <AdminSidebarSkeleton />
  if (!session) redirect("/auth")

  return <AppSidebar user={session.user} />
}

export function AdminShell({
  children,
  realtimeEnabled,
}: {
  children: ReactNode
  realtimeEnabled: boolean
}) {
  return (
    <SidebarProvider>
      <AuthenticatedSidebar />
      <SidebarInset className="min-w-0">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-5 md:px-8">
          <SidebarTrigger
            aria-label="Abrir ou fechar navegação"
            className="text-text-secondary size-9"
          />
          <AdminBreadcrumb />
          <BookingLiveUpdates enabled={realtimeEnabled} />
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
