"use client"

import { AdminPageSkeleton } from "@/app/_components/skeletons/admin-shell-skeleton"
import { authClient } from "@/app/_lib/auth-client"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"

export function AdminPage({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) return <AdminPageSkeleton />
  if (!session) redirect("/auth")

  return children
}
