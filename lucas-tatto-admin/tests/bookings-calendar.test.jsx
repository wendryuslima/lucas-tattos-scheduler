import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import dayjs from "dayjs"
import { CalendarGrid } from "../app/_components/bookings-calendar/calendar-grid"
import { getCalendarRange, toCalendarDate } from "../app/_lib/calendar-date"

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
      status: "CONFIRMED",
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
