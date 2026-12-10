"use client"

import { GoogleSignIn } from "@/app/_components/google-sign-in"
import { AuthSkeleton } from "@/app/_components/skeletons/auth-skeleton"
import { authClient } from "@/app/_lib/auth-client"
import { redirect } from "next/navigation"

export default function AuthPage() {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return <AuthSkeleton />
  }

  if (session) {
    redirect("/")
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <p className="font-brand text-2xl font-semibold tracking-tight text-foreground">
            Lucas Tatto
          </p>
          <p className="text-text-secondary mt-2 text-sm">
            Administração do estúdio
          </p>
        </div>

        <section className="rounded-lg border border-border bg-panel p-8 shadow-2xl shadow-background/40 sm:p-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-confirmed">
            Acesso ao painel
          </p>
          <h1 className="text-2xl">Entre na sua conta</h1>
          <p className="text-text-secondary mt-3 text-sm leading-6">
            Use sua conta do Google para acessar os agendamentos e as
            informações do estúdio.
          </p>

          <div className="mt-8">
            <GoogleSignIn />
          </div>
        </section>
      </div>
    </main>
  )
}
