import { AdminPage } from "@/app/_components/admin-page"
import { BookingsList } from "@/app/_components/bookings-list/bookings-list"
import { Suspense } from "react"

export default function BookingsPage() {
  return (
    <AdminPage>
      <main className="w-full min-w-0 flex-1 px-6 py-10 md:px-12 md:py-14">
        <h1>Agendamentos</h1>
        <p className="text-text-secondary mt-3 text-sm">
          Acompanhe os agendamentos e os dados dos clientes do estúdio.
        </p>
        <Suspense
          fallback={
            <p className="text-text-secondary mt-8 text-sm">
              Carregando agendamentos...
            </p>
          }
        >
          <BookingsList />
        </Suspense>
      </main>
    </AdminPage>
  )
}
