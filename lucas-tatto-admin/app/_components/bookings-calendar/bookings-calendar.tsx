"use client"

import { BookingStatusLegend } from "@/app/_components/bookings-calendar/booking-status-legend"
import { CalendarControls } from "@/app/_components/bookings-calendar/calendar-controls"
import { CalendarDay } from "@/app/_components/bookings-calendar/calendar-day"
import { CalendarGrid } from "@/app/_components/bookings-calendar/calendar-grid"
import { MobileCalendar } from "@/app/_components/bookings-calendar/mobile-calendar"
import { useBookings } from "@/app/_hooks/use-bookings"
import {
  dateMask,
  formatCalendarTitle,
  getCalendarRange,
  isValidDate,
  studioTimezone,
} from "@/app/_lib/calendar-date"
import type { CalendarView } from "@/app/_types/booking"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import dayjs from "dayjs"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

export function BookingsCalendar() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const viewParam = searchParams.get("visao")
  const view: CalendarView =
    viewParam === "mes" || viewParam === "dia" ? viewParam : "semana"
  const dateParam = searchParams.get("data")
  const today = dayjs().tz(studioTimezone).format(dateMask)
  const selected = dayjs.utc(isValidDate(dateParam) ? dateParam : today)
  const { start, end } = getCalendarRange(selected, view)
  const { bookings, isLoading, hasError, retry } = useBookings(
    start.format(dateMask),
    end.format(dateMask),
  )

  function navigate(nextView: CalendarView, date: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("visao", nextView)
    params.set("data", date)
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <section className="mt-8" aria-label="Calendário de agendamentos">
      <CalendarControls
        view={view}
        selected={selected}
        today={today}
        navigate={navigate}
      />
      <h2 className="mb-5 mt-8 text-lg font-semibold capitalize">
        {formatCalendarTitle(selected, view, start, end)}
      </h2>
      <div aria-live="polite">
        {isLoading ? (
          <Skeleton className="h-80 w-full" />
        ) : hasError ? (
          <div className="rounded-lg border border-border p-6">
            <p>Não foi possível carregar os agendamentos.</p>
            <Button className="mt-4" variant="outline" onClick={retry}>
              Tentar novamente
            </Button>
          </div>
        ) : view === "dia" ? (
          <CalendarDay selected={selected} bookings={bookings} />
        ) : (
          <>
            <MobileCalendar
              start={start}
              end={end}
              selected={selected}
              view={view}
              today={today}
              bookings={bookings}
              onSelect={(date) => navigate(view, date)}
            />
            <div className="hidden xl:block">
              <CalendarGrid
                start={start}
                end={end}
                selected={selected}
                view={view}
                today={today}
                bookings={bookings}
                onSelect={(date) => navigate("dia", date)}
              />
            </div>
          </>
        )}
      </div>
      <BookingStatusLegend />
    </section>
  )
}
