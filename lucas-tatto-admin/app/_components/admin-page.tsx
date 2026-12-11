import { AdminPageSkeleton } from "@/app/_components/skeletons/admin-shell-skeleton"
import { auth } from "@/app/_lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { Suspense, type ReactNode } from "react"

export function AdminPage({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AuthenticatedPage>{children}</AuthenticatedPage>
    </Suspense>
  )
}

async function AuthenticatedPage({ children }: { children: ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/auth")

  return children
}
