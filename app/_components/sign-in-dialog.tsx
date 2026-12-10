"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "./ui/button"
import { ButtonLoading } from "./skeletons/button-loading"
import { DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog"
import { signIn } from "next-auth/react"

const SigInDialog = () => {
  const [isSigningIn, setIsSigningIn] = useState(false)
  const handleLoginWithGoogleClick = async () => {
    setIsSigningIn(true)
    try {
      await signIn("google")
    } finally {
      setIsSigningIn(false)
    }
  }
  return (
    <>
      <DialogHeader>
        <DialogTitle>Faça seu login na plataforma</DialogTitle>
        <DialogDescription>
          Conect-se usando sua conta do Google
        </DialogDescription>
      </DialogHeader>

      <Button
        onClick={handleLoginWithGoogleClick}
        disabled={isSigningIn}
        variant="outline"
        className="flex gap-2 font-bold"
      >
        {isSigningIn ? (
          <ButtonLoading label="Entrando" />
        ) : (
          <>
            <Image src="/google.svg" width={18} height={18} alt="" />
            Google
          </>
        )}
      </Button>
    </>
  )
}

export default SigInDialog
