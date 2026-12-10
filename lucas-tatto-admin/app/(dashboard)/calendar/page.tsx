import { AdminPage } from "@/app/_components/admin-page"
import { BookingsCalendar } from "@/app/_components/bookings-calendar/bookings-calendar"
import { Suspense } from "react"

export default function CalendarPage() {
  return (
    <AdminPage>
      <main className="w-full min-w-0 flex-1 px-6 py-10 md:px-12 md:py-14">
        <h1>Agenda</h1>
        <p className="text-text-secondary mt-3 text-sm">
          Acompanhe os agendamentos e os dados dos clientes do estúdio.
        </p>
        <Suspense
          fallback={
            <p className="text-text-secondary mt-8 text-sm">
              Carregando agenda...
            </p>
          }
        >
          <BookingsCalendar />
        </Suspense>
      </main>
    </AdminPage>
  )
}
