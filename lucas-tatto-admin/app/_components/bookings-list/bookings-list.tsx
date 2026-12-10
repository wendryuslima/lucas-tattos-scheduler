"use client"

import { BookingFilters } from "@/app/_components/bookings-list/booking-filters"
import { BookingResults } from "@/app/_components/bookings-list/booking-results"
import { useBookingFilters } from "@/app/_hooks/use-booking-filters"
import { useBookings } from "@/app/_hooks/use-bookings"
import { dateMask } from "@/app/_lib/calendar-date"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import dayjs from "dayjs"

export function BookingsList() {
  const { date, status, isPending, updateFilter } = useBookingFilters()
  const end = date ? dayjs.utc(date).add(1, "day").format(dateMask) : undefined
  const { bookings, isLoading, hasError, retry } = useBookings(
    date,
    end,
    status,
  )
  const loading = isPending || isLoading

  return (
    <section
      className="mt-8"
      aria-label="Listagem de agendamentos"
      aria-busy={loading}
    >
      <BookingFilters
        date={date}
        status={status}
        disabled={isPending}
        onChange={updateFilter}
      />
      <div className="mt-6" aria-live="polite">
        {loading ? (
          <div role="status" className="space-y-3">
            <p className="text-text-secondary text-sm">
              Carregando agendamentos...
            </p>
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : hasError ? (
          <div
            role="alert"
            className="rounded-lg border border-border bg-panel p-6"
          >
            <p>Não foi possível carregar os agendamentos.</p>
            <Button className="mt-4" variant="outline" onClick={retry}>
              Tentar novamente
            </Button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-lg border border-border bg-panel p-6">
            <h2 className="text-base">Nenhum agendamento encontrado</h2>
            <p className="text-text-secondary mt-2 text-sm">
              {date || status
                ? "Altere ou remova os filtros para consultar outros agendamentos."
                : "Os agendamentos aparecerão aqui quando forem realizados."}
            </p>
          </div>
        ) : (
          <>
            <p className="text-text-secondary mb-4 text-sm">
              {bookings.length}{" "}
              {bookings.length === 1
                ? "agendamento encontrado"
                : "agendamentos encontrados"}
            </p>
            <BookingResults bookings={bookings} />
          </>
        )}
      </div>
    </section>
  )
}
