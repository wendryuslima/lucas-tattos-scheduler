import { AdminPage } from "@/app/_components/admin-page"
import { OverviewDashboard } from "@/app/_components/overview/overview-dashboard"

export default function OverviewPage() {
  return (
    <AdminPage>
      <main className="w-full min-w-0 flex-1 px-5 py-8 sm:px-6 md:px-12 md:py-14">
        <p className="text-text-secondary mb-3 text-xs">
          Seu estúdio, em harmonia
        </p>
        <h1 className="break-words">Visão geral</h1>
        <p className="text-text-secondary mt-3 text-sm">
          Acompanhe o mês e os atendimentos de hoje.
        </p>
        <OverviewDashboard />
      </main>
    </AdminPage>
  )
}
