"use client"

import { useState } from "react"
import Image from "next/image"
import { signIn } from "next-auth/react"
import { Button, type ButtonProps } from "./ui/button"
import { ButtonLoading } from "./skeletons/button-loading"
import { cn } from "../_lib/utils"

export default function GoogleSignInButton({
  callbackUrl,
  className,
  label = "Google",
  variant = "outline",
}: {
  callbackUrl?: string
  className?: string
  label?: string
  variant?: ButtonProps["variant"]
}) {
  const [isSigningIn, setIsSigningIn] = useState(false)

  const handleLoginWithGoogleClick = async () => {
    setIsSigningIn(true)
    try {
      await signIn("google", { callbackUrl })
    } finally {
      setIsSigningIn(false)
    }
  }

  return (
    <Button
      type="button"
      onClick={handleLoginWithGoogleClick}
      disabled={isSigningIn}
      aria-busy={isSigningIn}
      variant={variant}
      className={cn("flex gap-2 font-bold", className)}
    >
      {isSigningIn ? (
        <ButtonLoading label="Entrando" />
      ) : (
        <>
          <Image
            src="/google.svg"
            width={18}
            height={18}
            alt=""
            className={variant === "default" ? "invert" : undefined}
          />
          {label}
        </>
      )}
    </Button>
  )
}
