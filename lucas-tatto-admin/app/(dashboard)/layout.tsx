import { AdminShell } from "@/app/_components/admin-shell"
import { QueryProvider } from "@/app/_components/query-provider"
import type { ReactNode } from "react"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <AdminShell realtimeEnabled={Boolean(process.env.ABLY_API_KEY)}>
        {children}
      </AdminShell>
    </QueryProvider>
  )
}
