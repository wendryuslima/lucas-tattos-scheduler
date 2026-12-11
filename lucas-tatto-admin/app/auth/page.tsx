import { AuthContent } from "@/app/_components/auth-content"
import { AuthSkeleton } from "@/app/_components/skeletons/auth-skeleton"
import { auth } from "@/app/_lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { Suspense } from "react"

export default function AuthPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <SignedOutPage />
    </Suspense>
  )
}

async function SignedOutPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session) redirect("/")

  return <AuthContent />
}
