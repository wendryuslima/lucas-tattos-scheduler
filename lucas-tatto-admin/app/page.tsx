"use client"

import { signOut } from "@/app/_actions/sign-out"
import { Button } from "@/components/ui/button"
import { authClient } from "@/app/_lib/auth-client"
import { CalendarDays } from "lucide-react"
import { redirect } from "next/navigation"

export default function Home() {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return <main className="min-h-screen bg-background" aria-busy="true" />
  }

  if (!session) {
    redirect("/auth")
  }

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <aside className="border-b border-border bg-sidebar px-6 py-6 md:w-60 md:border-b-0 md:border-r md:py-9">
        <span className="font-brand text-lg font-semibold tracking-tight text-foreground">
          Lucas Tatto
        </span>
        <p className="text-text-secondary mt-1 text-xs">Administração</p>
        <form action={signOut} className="mt-8">
          <Button variant="outline" type="submit" className="w-full">
            Sair da conta
          </Button>
        </form>
      </aside>

      <main className="w-full flex-1 px-6 py-10 md:px-12 md:py-14">
        <p className="text-text-secondary mb-2 text-sm">
          Olá, {session.user.name}
        </p>
        <h1>Painel administrativo</h1>
        <p className="text-text-secondary mt-3 text-sm">
          Acompanhe os agendamentos e as informações do estúdio.
        </p>

        <section className="mt-10 rounded-lg border border-border bg-panel p-6">
          <div className="flex items-center gap-2">
            <CalendarDays
              aria-hidden="true"
              className="text-confirmed"
              size={18}
              strokeWidth={1.5}
            />
            <h2 className="text-base">Visão geral</h2>
          </div>
          <p className="text-text-secondary mt-2 text-sm">
            As informações do estúdio aparecerão aqui.
          </p>
        </section>
      </main>
    </div>
  )
}
