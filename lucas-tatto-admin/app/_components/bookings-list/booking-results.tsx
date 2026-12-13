import { formatStudioDate } from "@/app/_lib/calendar-date"
import { timeMask } from "@/app/_lib/helpers/date-masks"
import { formatBookingPrice } from "@/app/_lib/format-booking-price"
import type { Booking } from "@/app/_types/booking"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export function BookingResults({ bookings }: { bookings: Booking[] }) {
  return (
    <>
      <div className="hidden rounded-lg border border-border bg-panel xl:block">
        <Table className="[&_th]:text-text-secondary table-fixed [&_td]:whitespace-normal [&_td]:px-4 [&_td]:py-5 [&_th]:whitespace-normal [&_th]:px-4 [&_tr]:border-border">
          <caption className="sr-only">Agendamentos do estúdio</caption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="w-[30%]">
                Cliente
              </TableHead>
              <TableHead scope="col" className="w-[30%]">
                Serviço
              </TableHead>
              <TableHead scope="col" className="w-[14%]">
                Valor
              </TableHead>
              <TableHead scope="col" className="w-[14%]">
                Data
              </TableHead>
              <TableHead scope="col" className="w-[12%]">
                Horário
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking.id}>
                <TableCell className="break-words font-semibold">
                  {booking.customerName || "Cliente sem nome"}
                  <p className="text-text-secondary mt-2 text-xs font-normal">
                    Telefone: {booking.customerPhone || "Não informado"}
                  </p>
                </TableCell>
                <TableCell className="break-words">
                  {booking.serviceName || "Sessão de tatuagem"}
                </TableCell>
                <TableCell>{formatBookingPrice(booking)}</TableCell>
                <TableCell>
                  <time dateTime={booking.date}>
                    {formatStudioDate(booking.date, "DD/MM/YYYY")}
                  </time>
                </TableCell>
                <TableCell>
                  {formatStudioDate(booking.date, timeMask)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="space-y-3 xl:hidden" aria-label="Agendamentos do estúdio">
        {bookings.map((booking) => (
          <li
            key={booking.id}
            className="min-w-0 rounded-lg border border-border bg-panel p-4"
          >
            <h2 className="break-words text-base font-semibold">
              {booking.customerName || "Cliente sem nome"}
            </h2>
            <p className="text-text-secondary mt-2 break-words text-sm">
              Telefone: {booking.customerPhone || "Não informado"}
            </p>
            <p className="mt-3 break-words text-sm">
              {booking.serviceName || "Sessão de tatuagem"}
            </p>
            <p className="mt-2 text-sm font-semibold">
              {formatBookingPrice(booking)}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <time dateTime={booking.date} className="text-sm">
                {formatStudioDate(booking.date, "DD/MM/YYYY")} às{" "}
                {formatStudioDate(booking.date, timeMask)}
              </time>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
