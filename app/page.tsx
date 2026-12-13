import Link from "next/link"
import BookingForm from "./_components/booking-form"
import Header from "./_components/header"
import { Button } from "./_components/ui/button"

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-5 py-12 md:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Lucas Tattoo / Agenda
            </p>
            <h1>Registrar agendamento</h1>
            <p className="text-muted-foreground">
              Cadastre o cliente, o serviço e o valor da sessão. Informe o dia e
              o horário combinados com o cliente.
            </p>
          </div>
          <Button className="w-full" asChild variant="outline">
            <Link href="/bookings">Ver agendamentos</Link>
          </Button>
        </div>
        <BookingForm />
      </main>
    </>
  )
}
