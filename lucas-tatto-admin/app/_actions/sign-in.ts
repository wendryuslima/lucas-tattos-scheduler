"use server"

import { auth } from "@/app/_lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export async function signInWithGoogle() {
  const response = await auth.api.signInSocial({
    body: { provider: "google", callbackURL: "/" },
    headers: await headers(),
  })

  if (!response.url) {
    throw new Error("Não foi possível iniciar o login com Google.")
  }

  redirect(response.url)
}
