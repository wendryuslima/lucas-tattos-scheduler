"use client"

import { CalendarIcon, HomeIcon, LogInIcon, LogOutIcon } from "lucide-react"
import { Button } from "./ui/button"
import { SheetClose, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet"
import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog"
import { signOut, useSession } from "next-auth/react"
import SigInDialog from "./sign-in-dialog"

const navigation = [
  { title: "Início", href: "/", icon: HomeIcon },
  { title: "Agendamentos", href: "/bookings", icon: CalendarIcon },
]

const MenuItem = () => {
  const { data } = useSession()
  const [failedImage, setFailedImage] = useState<string | null>(null)
  const image = data?.user?.image
  const pathname = usePathname()
  const initials = (data?.user?.name ?? "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()

  const handleLogoutClick = () => signOut()

  return (
    <SheetContent
      side="left"
      className="font-ui flex w-72 max-w-[calc(100%-2rem)] flex-col gap-0 p-0 sm:max-w-none"
    >
      <SheetHeader className="sr-only">
        <SheetTitle>Navegação do estúdio</SheetTitle>
      </SheetHeader>

      <div className="px-6 pb-12 pt-9">
        <SheetClose asChild>
          <Link
            href="/"
            className="font-brand text-[27px] font-bold leading-[0.98] tracking-[-0.065em] text-foreground"
          >
            lucas
            <br />
            tattoo<span className="text-confirmed">.</span>
          </Link>
        </SheetClose>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4">
        <nav aria-label="Navegação principal">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-subtle">
            Estúdio
          </p>
          <ul className="flex flex-col gap-1">
            {navigation.map(({ title, href, icon: Icon }) => {
              const isActive = pathname === href

              return (
                <li
                  key={href}
                  className={
                    isActive
                      ? "relative before:absolute before:-left-4 before:top-1/2 before:h-4 before:w-0.5 before:-translate-y-1/2 before:rounded-r-sm before:bg-confirmed before:content-['']"
                      : "relative"
                  }
                >
                  <SheetClose asChild>
                    <Button
                      asChild
                      variant="ghost"
                      data-active={isActive}
                      className="h-11 w-full justify-start gap-3 rounded-md px-3 text-[13px] font-normal text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:bg-hover/70 data-[active=true]:bg-hover data-[active=true]:font-medium data-[active=true]:text-foreground"
                    >
                      <Link
                        href={href}
                        aria-current={isActive ? "page" : undefined}
                      >
                        <Icon
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                          strokeWidth={1.6}
                        />
                        <span>{title}</span>
                      </Link>
                    </Button>
                  </SheetClose>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="mt-auto px-3 pb-7 pt-12">
          <p className="mb-4 text-[10px] uppercase tracking-[0.2em] text-subtle">
            Feito para criar
          </p>
          <p className="font-brand max-w-44 text-lg font-semibold leading-snug tracking-tight text-foreground">
            Sua arte merece tempo e espaço.
          </p>
          <div className="mt-5 h-px w-7 bg-border" />
        </div>
      </div>

      <div className="mx-4 flex flex-col gap-2 border-t border-border px-2 py-5">
        {data?.user ? (
          <>
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-[10px] font-semibold text-confirmed"
                aria-hidden="true"
              >
                {image && image !== failedImage ? (
                  <Image
                    src={image}
                    alt=""
                    width={36}
                    height={36}
                    unoptimized
                    className="h-full w-full object-cover"
                    onError={() => setFailedImage(image)}
                  />
                ) : (
                  initials
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-foreground">
                  {data.user.name}
                </p>
                <p
                  className="truncate text-[11px] text-muted-foreground"
                  title={data.user.email ?? undefined}
                >
                  {data.user.email}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              className="mt-2 w-full cursor-pointer justify-start gap-2 text-muted-foreground hover:bg-hover hover:text-foreground"
              variant="ghost"
              onClick={handleLogoutClick}
            >
              <LogOutIcon className="h-4 w-4" aria-hidden="true" />
              Sair da conta
            </Button>
          </>
        ) : (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="w-full justify-start gap-2 text-muted-foreground hover:bg-hover hover:text-foreground"
              >
                <LogInIcon className="h-4 w-4" aria-hidden="true" />
                Entrar na conta
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[90%]">
              <SigInDialog />
            </DialogContent>
          </Dialog>
        )}
      </div>
    </SheetContent>
  )
}

export default MenuItem
