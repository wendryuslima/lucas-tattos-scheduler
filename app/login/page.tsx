import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import GoogleSignInButton from "../_components/google-sign-in-button"
import { Card, CardContent, CardHeader } from "../_components/ui/card"
import { authOptions } from "../_lib/auth"

export default async function Login() {
  const session = await getServerSession(authOptions)

  if (session?.user) {
    redirect("/")
  }

  return (
    <main className="flex min-h-[calc(100svh-6rem)] items-center justify-center px-5 py-12 sm:px-8">
      <div className="w-full max-w-[400px]">
        <div className="mb-9 flex flex-col items-center text-center sm:mb-10">
          <p
            aria-label="Lucas Tattoo"
            className="font-brand text-left text-[44px] font-bold leading-[0.95] tracking-[-0.065em] sm:text-5xl"
          >
            lucas
            <br />
            tattoo<span className="text-confirmed">.</span>
          </p>
          <p className="mt-5 text-[13px] leading-relaxed text-muted-foreground">
            Sua arte merece tempo e espaço.
          </p>
        </div>

        <Card className="rounded-xl border-border/80">
          <CardHeader className="space-y-3 px-6 pb-7 pt-7 sm:px-8 sm:pt-8">
            <h1 className="text-2xl font-semibold leading-tight tracking-tight sm:text-[26px]">
              Acesse sua agenda
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Entre com sua conta Google para organizar seus atendimentos.
            </p>
          </CardHeader>
          <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
            <GoogleSignInButton
              callbackUrl="/"
              variant="default"
              className="h-12 w-full gap-3 rounded-lg text-sm font-semibold"
              label="Continuar com Google"
            />
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
