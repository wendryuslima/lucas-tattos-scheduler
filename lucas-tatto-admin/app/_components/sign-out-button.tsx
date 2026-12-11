"use client"

import { authClient } from "@/app/_lib/auth-client"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { useState } from "react"

export function SignOutButton() {
  const [isPending, setIsPending] = useState(false)
  const [hasError, setHasError] = useState(false)

  async function signOut() {
    setIsPending(true)
    setHasError(false)
    try {
      const { error } = await authClient.signOut()
      if (error) throw error

      window.location.replace("/auth")
    } catch {
      setHasError(true)
      setIsPending(false)
    }
  }

  return (
    <div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isPending}
        aria-busy={isPending}
        onClick={signOut}
        className="mt-2 w-full cursor-pointer justify-start gap-2 text-muted-foreground hover:bg-hover hover:text-foreground"
      >
        <LogOut aria-hidden="true" className="size-4" />
        {isPending ? "Saindo…" : "Sair da conta"}
      </Button>
      {hasError && (
        <p role="alert" className="mt-2 text-xs text-cancelled">
          Não foi possível sair. Tente novamente.
        </p>
      )}
    </div>
  )
}
