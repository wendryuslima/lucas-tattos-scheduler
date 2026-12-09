import { signInWithGoogle } from "@/app/_actions/sign-in"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export function GoogleSignIn() {
  return (
    <form action={signInWithGoogle}>
      <Button className="w-full" size="lg" type="submit">
        <Image src="/google.svg" width={18} height={18} alt="" />
        Continuar com Google
      </Button>
    </form>
  )
}
