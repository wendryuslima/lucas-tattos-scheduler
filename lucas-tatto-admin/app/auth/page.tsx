"use client"

import { GoogleSignIn } from "@/app/_components/google-sign-in"
import { AuthSkeleton } from "@/app/_components/skeletons/auth-skeleton"
import { authClient } from "@/app/_lib/auth-client"
import { redirect } from "next/navigation"
import { AuthShell } from "@/app/_components/auth-shell"
import styles from "@/app/_components/auth-shell.module.css"

export default function AuthPage() {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return <AuthSkeleton />
  }

  if (session) {
    redirect("/")
  }

  return (
    <AuthShell>
      <h1 className={styles.title}>Bem-vindo de volta</h1>
      <p className={styles.description}>
        Acesse a agenda e gerencie seu estúdio.
      </p>
      <div className={styles.signIn}>
        <GoogleSignIn />
      </div>
    </AuthShell>
  )
}
