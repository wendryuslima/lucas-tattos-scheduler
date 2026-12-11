"use client"

import { useFormStatus } from "react-dom"
import { ButtonLoading } from "@/app/_components/skeletons/button-loading"
import { signInWithGoogle } from "@/app/_actions/sign-in"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import styles from "./auth-shell.module.css"

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button
      className={styles.googleButton}
      size="lg"
      type="submit"
      disabled={pending}
      aria-busy={pending}
    >
      {pending ? (
        <ButtonLoading label="Entrando" />
      ) : (
        <>
          <Image src="/google.svg" width={18} height={18} alt="" />
          Continuar com Google
        </>
      )}
    </Button>
  )
}

export function GoogleSignIn() {
  return (
    <form action={signInWithGoogle}>
      <SubmitButton />
    </form>
  )
}
