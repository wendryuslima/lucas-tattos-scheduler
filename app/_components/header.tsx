"use client"

import MenuItem from "./menu-item"
import { Sheet, SheetTrigger } from "./ui/sheet"
import { Button } from "./ui/button"
import { MenuIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const Header = () => {
  const pathname = usePathname()
  const currentPage = pathname === "/bookings" ? "Meus agendamentos" : "Agenda"

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-5 md:px-8">
      <Sheet>
        <SheetTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className="h-9 w-9 shrink-0 text-muted-foreground"
            aria-label="Abrir navegação"
          >
            <MenuIcon className="h-5 w-5" aria-hidden="true" />
          </Button>
        </SheetTrigger>
        <MenuItem />
      </Sheet>
      <nav
        aria-label="Localização"
        className="flex min-w-0 items-center gap-2 text-xs"
      >
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          Estúdio
        </Link>
        <span className="text-subtle" aria-hidden="true">
          /
        </span>
        <span className="truncate font-medium" aria-current="page">
          {currentPage}
        </span>
      </nav>
    </header>
  )
}

export default Header
