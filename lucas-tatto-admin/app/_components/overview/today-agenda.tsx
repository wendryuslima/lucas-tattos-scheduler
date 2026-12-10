import { TodayBookingItem } from "@/app/_components/overview/today-booking-item"
import type { TodayBooking } from "@/app/_types/overview"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { ArrowUpRight, CalendarDays, Plus } from "lucide-react"
import Link from "next/link"

export function TodayAgenda({
  today,
  bookings,
}: {
  today: string
  bookings: TodayBooking[]
}) {
  return (
    <Card className="mt-6 overflow-hidden">
      <section aria-labelledby="today-agenda-title">
        <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-6 sm:p-7">
          <div className="min-w-0">
            <h2 id="today-agenda-title" className="text-base sm:text-lg">
              Sua agenda de hoje
            </h2>
            <p className="text-text-secondary mt-2 text-[10px] sm:text-sm">
              {dayjs(today).locale("pt-br").format("D [de] MMMM")} ·{" "}
              {bookings.length}{" "}
              {bookings.length === 1 ? "atendimento" : "atendimentos"}
            </p>
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-text-secondary shrink-0 gap-1.5 px-0 text-[9px] sm:gap-2 sm:px-3 sm:text-sm"
          >
            <Link href={`/agenda?visao=dia&data=${today}`}>
              Ver agenda{" "}
              <ArrowUpRight aria-hidden="true" className="size-3 sm:size-4" />
            </Link>
          </Button>
        </header>
        {bookings.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <CalendarDays
              aria-hidden="true"
              className="mx-auto mb-4 size-6 text-confirmed"
              strokeWidth={1.5}
            />
            <h3 className="text-base">Nenhum agendamento para hoje</h3>
            <p className="text-text-secondary mt-2 text-sm">
              Consulte a agenda para acompanhar os próximos atendimentos.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border px-4 sm:px-7">
            {bookings.map((booking) => (
              <TodayBookingItem key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
        <footer className="flex items-center justify-between gap-2 border-t border-dashed border-border px-4 py-3 sm:px-7 sm:py-4">
          <p className="text-text-subtle flex items-center gap-1.5 text-[9px] leading-relaxed sm:text-xs">
            <span
              aria-hidden="true"
              className="size-1 shrink-0 rounded-full bg-confirmed"
            />
            Um intervalo para respirar, criar e inspirar.
          </p>
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="text-text-subtle size-8 shrink-0"
          >
            <Link
              href={`/agenda?visao=dia&data=${today}`}
              aria-label="Abrir agenda completa"
            >
              <Plus aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </footer>
      </section>
    </Card>
  )
}
