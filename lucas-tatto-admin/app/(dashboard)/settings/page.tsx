import { AdminPage } from "@/app/_components/admin-page"
import { AvailabilityForm } from "@/app/_components/availability-form"

export default function SettingsPage() {
  return (
    <AdminPage>
      <main className="w-full flex-1 px-6 py-10 md:px-12 md:py-14">
        <h1>Configurações</h1>
        <p className="text-text-secondary mt-3 text-sm">
          Organize os dias e horários de atendimento do estúdio.
        </p>
        <AvailabilityForm />
      </main>
    </AdminPage>
  )
}
