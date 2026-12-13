"use client"

import { DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog"
import GoogleSignInButton from "./google-sign-in-button"

const SigInDialog = () => {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Faça seu login na plataforma</DialogTitle>
        <DialogDescription>
          Conect-se usando sua conta do Google
        </DialogDescription>
      </DialogHeader>

      <GoogleSignInButton />
    </>
  )
}

export default SigInDialog
