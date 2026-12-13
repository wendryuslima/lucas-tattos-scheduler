import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import dayjs from "dayjs"
import { CalendarGrid } from "../app/_components/bookings-calendar/calendar-grid"
import { BookingDayItem } from "../app/_components/bookings-calendar/booking-day-item"
import { BookingCalendarItem } from "../app/_components/bookings-calendar/booking-calendar-item"
import { TodayBookingItem } from "../app/_components/overview/today-booking-item"
import { BookingResults } from "../app/_components/bookings-list/booking-results"
import { getCalendarRange, toCalendarDate } from "../app/_lib/calendar-date"
import { formatBookingPrice } from "../app/_lib/format-booking-price"

function renderCalendar(date, view, compact = false, bookings = []) {
  const selected = dayjs.utc(date)
  return renderToStaticMarkup(
    <CalendarGrid
      {...getCalendarRange(selected, view)}
      selected={selected}
      view={view}
      today={date}
      compact={compact}
      bookings={bookings}
      onSelect={() => {}}
    />,
  )
}

test("weekly Calendar includes all seven dates across the month and year boundary", () => {
  for (const compact of [true, false]) {
    const html = renderCalendar("2027-01-01", "semana", compact)
    expect(html).toContain('data-slot="calendar"')
    expect(html.match(/<button[^>]*data-day=/g)).toHaveLength(7)
    expect(html).toContain("28/12/2026, 0 agendamentos")
    expect(html).toContain("03/01/2027, 0 agendamentos")
    expect(html).not.toContain("04/01/2027, 0 agendamentos")
  }
})

test("monthly Calendar renders six weeks including outside dates when needed", () => {
  const html = renderCalendar("2026-08-15", "mes")
  expect(html.match(/<button[^>]*data-day=/g)).toHaveLength(42)
  expect(html).toContain("27/07/2026, 0 agendamentos")
  expect(html).toContain("06/09/2026, 0 agendamentos")
})

test("mobile indicators and desktop bookings use the studio day rather than UTC", () => {
  const bookings = [
    {
      id: "test-booking",
      date: "2027-01-01T02:30:00.000Z",
      customerName: "Cliente teste",
      serviceName: "Tatuagem teste",
    },
  ]
  for (const compact of [true, false]) {
    const html = renderCalendar("2027-01-01", "semana", compact, bookings)
    expect(html).toContain("31/12/2026, 1 agendamento")
    expect(html).toContain("01/01/2027, 0 agendamentos, hoje")
    if (!compact) {
      expect(html).toContain("Cliente teste")
      expect(html).toContain("23:30")
    }
  }
})

test("date picker preserves a calendar date without converting UTC midnight", () => {
  const date = toCalendarDate("2027-01-01")
  expect(date.getFullYear()).toBe(2027)
  expect(date.getMonth()).toBe(0)
  expect(date.getDate()).toBe(1)
  expect(date.getHours()).toBe(12)
})

test("bookings render without status and use yellow agenda dividers", () => {
  const booking = {
    id: "booking",
    date: "2026-12-11T13:00:00.000Z",
    endsAt: "2026-12-11T15:00:00.000Z",
    customerName: "Cliente teste",
    customerEmail: "cliente@example.test",
    serviceName: "Tatuagem teste",
    notes: null,
  }
  for (const Component of [BookingDayItem, TodayBookingItem]) {
    const html = renderToStaticMarkup(<Component booking={booking} />)
    expect(html).toContain("border-yellow-400")
    expect(html).toContain("Cliente teste")
    expect(html).toContain("10:00")
    expect(html).not.toMatch(/Confirmado|Cancelado|Concluído|Não compareceu/)
  }
  const list = renderToStaticMarkup(<BookingResults bookings={[booking]} />)
  expect(list).not.toContain("cliente@example.test")
  expect(list).not.toContain("Status")
})

for (const currency of ["BRL", "EUR"]) {
  test(`manual client details and ${currency} prices appear throughout admin`, () => {
    const booking = {
      id: "manual",
      date: "2030-01-07T02:17:00.000Z",
      endsAt: null,
      customerName: "Cliente manual",
      customerPhone: "+351 912345678",
      customerEmail: "responsavel@example.test",
      serviceName: "Fechamento de braço",
      price: "1250.50",
      currency,
      notes: "Observação preservada",
    }
    for (const Component of [
      BookingDayItem,
      TodayBookingItem,
      BookingCalendarItem,
    ]) {
      const html = renderToStaticMarkup(
        <Component booking={booking} onSelect={() => {}} />,
      )
      expect(html).toContain(booking.customerName)
      expect(html).toContain(booking.serviceName)
      expect(html).toContain(formatBookingPrice(booking))
      expect(html).toContain("23:17")
      expect(html).not.toContain("min de sessão")
      expect(html).not.toContain(booking.customerEmail)
    }
    const html = renderToStaticMarkup(<BookingResults bookings={[booking]} />)
    expect(html).not.toContain(booking.customerEmail)
    for (const text of [
      booking.customerName,
      booking.customerPhone,
      booking.serviceName,
      formatBookingPrice(booking),
      "06/01/2030",
      "23:17",
    ]) {
      expect(html).toContain(text)
    }
  })
}

test("unknown legacy prices stay unknown while zero is formatted", () => {
  expect(formatBookingPrice({ price: null, currency: "BRL" })).toBe(
    "Valor não informado",
  )
  expect(formatBookingPrice({ price: "0.00", currency: "EUR" })).toContain(
    "0,00",
  )
})
